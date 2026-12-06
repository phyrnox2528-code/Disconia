const mongoose = require('mongoose');

// Clientes de la tienda (los administra el personal desde el panel)
const customerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        phone: { type: String, trim: true, default: '' },
        address: { type: String, trim: true, default: '' },
        notes: { type: String, trim: true, default: '' },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
