const mongoose = require('mongoose');

// Usuarios del panel (personal de la tienda)
const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true, select: false }, // se guarda cifrada con bcrypt
        role: { type: String, enum: ['admin', 'seller'], default: 'seller' },
    },
    { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
