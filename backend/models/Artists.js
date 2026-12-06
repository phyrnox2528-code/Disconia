const mongoose = require('mongoose');

const artistSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true, trim: true },
        country: { type: String, required: true, trim: true },
        formedYear: { type: Number, min: 1900, max: new Date().getFullYear() },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Artist', artistSchema);
