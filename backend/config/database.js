"use strict";

const mongoose = require('mongoose');

// Conecta con MongoDB usando la cadena del archivo .env
async function connectDB() {
    if (!process.env.MONGO_URI) {
        throw new Error('Falta la variable MONGO_URI en el archivo .env');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB conectado a la base ${mongoose.connection.name} en ${mongoose.connection.host}`);
}

module.exports = connectDB;
