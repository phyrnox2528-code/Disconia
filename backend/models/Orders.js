const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
    {
        cd: { type: mongoose.Schema.Types.ObjectId, ref: 'Cd', required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true, min: 0 }, // precio al momento de la venta
    },
    { _id: false }
);

// Una orden es una venta registrada por un usuario del panel para un cliente
const orderSchema = new mongoose.Schema(
    {
        customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // quien registró la venta
        items: { type: [itemSchema], validate: (v) => v.length > 0 },
        total: { type: Number, required: true, min: 0 },
        paymentMethod: { type: String, enum: ['cash', 'card', 'transfer'], default: 'cash' },
        status: { type: String, enum: ['pending', 'delivered', 'cancelled'], default: 'pending' },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
