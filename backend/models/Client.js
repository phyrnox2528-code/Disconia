const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
    name: {type: String, required: true, trim: true},
    email: {type: String, required: true, unique: true, trim: true, lowercase: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Correo electrónico inválido'
        ]
    },
    phone: {type: String, trim: true, default: ''},
    address: {type: String, trim: true, default:''}
}, {timestamps: true});

const Client = mongoose.model('Client', clientSchema);

module.exports = Client;