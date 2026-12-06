const mongoose = require('mongoose');

const cdSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        year: { type: Number, required: true, min: 1950, max: new Date().getFullYear() },
        price: { type: Number, required: true, min: 0 },
        stock: { type: Number, required: true, min: 0 },
        cover: String,
        artist: { type: mongoose.Schema.Types.ObjectId, ref: 'Artist', required: true },
        genre: { type: mongoose.Schema.Types.ObjectId, ref: 'Genre', required: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Cd', cdSchema);
