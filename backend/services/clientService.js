const Client = require('../models/Client');

class ClientService {

    async find() {
        return await Client.find();
    }

    async findOne(id) {
        return await Client.findById(id);
    }

    async create(data) {
        return await Client.create(data);
    }

    async update(id, data) {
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
        return await Client.findByIdAndDelete(id);
    }
}

module.exports = ClientService;