const mongoose = require('mongoose');

const saleDetailSchema = new mongoose.Schema({

    cd: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CD',
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isInteger
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    subtotal: {
        type: Number,
        required: true,
        min: 0
    }

}, {
    _id: false
});

const saleSchema = new mongoose.Schema({

    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client',
        required: true
    },

    details: {
        type: [saleDetailSchema],
        required: true,
        validate: {
            validator: details => details.length > 0,
            message: 'La venta debe contener al menos un CD'
        }
    },

    total: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        enum: ['pendiente', 'entregado', 'cancelado'],
        default: 'pendiente'
    },

    notes: {
        type: String,
        default: '',
        trim: true
    },

    seedKey: {
        type: String,
        unique: true,
        sparse: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Sale', saleSchema);