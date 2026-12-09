const Sale = require('../models/Sale');
const Client = require('../models/Client');
const CD = require('../models/CDs');
const HttpError = require('../utils/httpError');

class SaleService {

    async find() {

        return await Sale.find()
            .populate('client', 'name email phone')
            .populate('details.cd', 'title')
            .sort({ createdAt: -1 });
    }

    async findOne(id) {

        const sale = await Sale.findById(id)
            .populate('client', 'name email phone')
            .populate('details.cd', 'title');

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

    async create(data) {

        const client = await Client.findById(data.client);

        if (!client) {
            throw new HttpError(404, 'Cliente no encontrado');
        }

        const result = await this.calculateDetails(
            data.details
        );

        return await Sale.create({

            client: client._id,

            details: result.details,

            total: result.total,

            status: 'pendiente',

            notes: data.notes
        });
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

        if (!sale) {

            throw new HttpError(
                409,
                'Solo se pueden eliminar ventas canceladas'
            );
        }

        return sale;
    }
}

module.exports = SaleService;