const Client = require('../models/Client');
const Sale = require('../models/Sales');
const HttpError = require('../utils/httpError');

class ClientService {

    async find(search = '', page = 1, limit = 10) {

    const skip = (page - 1) * limit;

    const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );

    const filter = search ? {

        $or: [
            {
                name: {
                    $regex: escapedSearch,
                    $options: 'i'
                }
            },
            {
                email: {
                    $regex: escapedSearch,
                    $options: 'i'
                }
            },
            {
                phone: {
                    $regex: escapedSearch,
                    $options: 'i'
                }
            }
        ]

    } : {};

    const [clients, total] = await Promise.all([

        Client.find(filter)
            .sort({
                createdAt: -1,
                _id: -1
            })
            .skip(skip)
            .limit(limit),

        Client.countDocuments(filter)
    ]);

    return {
        data: clients,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
}

    async findOne(id) {

        return await Client.findById(id);
    }

    async create(data) {

        if (typeof data.email !== 'string') {

            throw new HttpError(
                400,
                'El correo electrónico es obligatorio'
            );
        }

        data.email = data.email.trim().toLowerCase();

        const existingClient = await Client.findOne({
            email: data.email
        });

        if (existingClient) {

            throw new HttpError(
                409,
                'El correo electrónico ya está registrado'
            );
        }

        return await Client.create(data);
    }

    async update(id, data) {

        if (data.email !== undefined) {

            if (typeof data.email !== 'string') {

                throw new HttpError(
                    400,
                    'Correo electrónico inválido'
                );
            }

            data.email = data.email.trim().toLowerCase();

            const existingClient = await Client.findOne({
                email: data.email,
                _id: { $ne: id }
            });

            if (existingClient) {

                throw new HttpError(
                    409,
                    'El correo electrónico ya está registrado'
                );
            }
        }

        return await Client.findByIdAndUpdate(
            id,
            data,
            {
                new: true,
                runValidators: true
            }
        );
    }

    async delete(id) {

        const existingSale = await Sale.exists({
            client: id
        });

        if (existingSale) {

            throw new HttpError(
                409,
                'No se puede eliminar un cliente con ventas asociadas'
            );
        }

        return await Client.findByIdAndDelete(id);
    }
}

module.exports = ClientService;