const Sale = require('../models/Sales');
const Client = require('../models/Client');
const CD = require('../models/Cds');
const HttpError = require('../utils/httpError');
const mongoose = require('mongoose');

class SaleService {

    async find() {

        return await Sale.find()
            .populate('client', 'name email phone')
            .populate({
                path: 'details.cd',
                select: 'title',
                model: CD
            })
            .sort({ createdAt: -1 });
    }

    async findOne(id) {

        const sale = await Sale.findById(id)
            .populate('client', 'name email phone')
            .populate({
                path: 'details.cd',
                select: 'title',
                model: CD
            });

        if (!sale) {
            throw new HttpError(404, 'Venta no encontrada');
        }

        return sale;
    }

    async calculateDetails(items, session = null) {

        if (!Array.isArray(items) || items.length === 0) {

            throw new HttpError(
                400,
                'Debes seleccionar al menos un CD'
            );
        }

        const quantities = new Map();

        for (const item of items) {

            if (
                !item.cd ||
                !Number.isSafeInteger(item.quantity) ||
                item.quantity < 1
            ) {
                throw new HttpError(
                    400,
                    'Cantidad o CD inválido'
                );
            }

            const id = String(item.cd);

            quantities.set(
                id,
                (quantities.get(id) || 0) + item.quantity
            );
        }

        const details = [];

        let totalCents = 0;

        for (const [id, quantity] of quantities) {

            const cd = await CD.findById(id).session(session);

            if (!cd) {

                throw new HttpError(
                    404,
                    'CD no encontrado'
                );
            }

            const priceCents = Math.round(cd.price * 100);
            const subtotalCents = priceCents * quantity;

            if (
                !Number.isSafeInteger(subtotalCents) ||
                subtotalCents < 0
            ) {
                throw new HttpError(400, 'Importe inválido');
            }

            details.push({
                cd: cd._id,
                quantity,
                price: priceCents / 100,
                subtotal: subtotalCents / 100
            });

            totalCents += subtotalCents;
        }

        if (!Number.isSafeInteger(totalCents)) {
            throw new HttpError(400, 'Total inválido');
        }

        return {
            details,
            total: totalCents / 100
        };
    }

    async create(data, seedKey = undefined) {

    let sale;

    await mongoose.connection.transaction(
        async session => {

            if (seedKey) {

                const existing = await Sale.findOne({
                    seedKey
                }).session(session);

                if (existing) {
                    sale = existing;
                    return;
                }
            }

            const client = await Client.findById(
                data.client
            ).session(session);

            if (!client) {

                throw new HttpError(
                    404,
                    'Cliente no encontrado'
                );
            }

            const result = await this.calculateDetails(
                data.details,
                session
            );

            await this.reserveStock(
                result.details,
                session
            );

            const newSale = new Sale({

                client: client._id,

                details: result.details,

                total: result.total,

                status: 'pendiente',

                notes: data.notes,

                seedKey
            });

            sale = await newSale.save({ session });
        }
    );

    return sale;
}

    async update(id, data) {

        const sale = await Sale.findByIdAndUpdate(
            id,
            {
                $set: {
                    notes: data.notes || ''
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!sale) {
            throw new HttpError(404, 'Venta no encontrada');
        }

        return sale;
    }

    async delete(id) {

    const sale = await Sale.findOneAndDelete({
        _id: id,
        status: 'cancelado'
    });

    if (sale) {
        return sale;
    }

    const exists = await Sale.exists({ _id: id });

    if (!exists) {

        throw new HttpError(
            404,
            'Venta no encontrada'
        );
    }

    throw new HttpError(
        409,
        'Solo se pueden eliminar ventas canceladas'
    );
}
    async reserveStock(details, session) {

        for (const item of details) {
            const cd = await CD.findOneAndUpdate(
                {
                    _id: item.cd,
                    stock: {
                        $gte: item.quantity
                    }
                },
                {
                    $inc: {
                        stock: -item.quantity
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!cd) {
                throw new HttpError(
                    409,
                    'Existencias insuficientes para completar la venta'
                );
            }
        }
    }

    async changeStatus(id, newStatus) {

    if (!['entregado', 'cancelado'].includes(newStatus)) {

        throw new HttpError(
            400,
            'Estado de venta inválido'
        );
    }

    let result;

    await mongoose.connection.transaction(
        async session => {

            const sale = await Sale.findById(id)
                .session(session);

            if (!sale) {

                throw new HttpError(
                    404,
                    'Venta no encontrada'
                );
            }

            if (sale.status !== 'pendiente') {

                throw new HttpError(
                    409,
                    `No se puede cambiar una venta ${sale.status}`
                );
            }

            if (newStatus === 'cancelado') {

                for (const item of sale.details) {

                    const cd = await CD.findByIdAndUpdate(
                        item.cd,
                        {
                            $inc: {
                                stock: item.quantity
                            }
                        },
                        {
                            session,
                            new: true
                        }
                    );

                    if (!cd) {

                        throw new HttpError(
                            409,
                            'No se pudo restituir el inventario'
                        );
                    }
                }
            }

            sale.status = newStatus;

            result = await sale.save({ session });
        }
    );

    return result;
}
}

module.exports = SaleService;