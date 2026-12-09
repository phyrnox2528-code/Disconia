
const httpError = require('../utils/httpError');
const Genre = require('../models/Genres');
const Cd = require('../models/Cds');

class GenresServices {

    // Obtener todos los géneros
    async find() {
        return Genre.find().sort({ name: 1 });
    }

    // Encontrar un género por ID
    async findOne(id) {
        const genre = await Genre.findById(id);

        if (!genre) {
            throw httpError(404, 'Género no encontrado');
        }

        return genre;
    }

    // Crear un nuevo género
    async create(data) {
        return Genre.create(data);
    }

    // Actualizar un género
    async update(id, changes) {
        const genre = await Genre.findByIdAndUpdate(id, changes, {
            new: true,
            runValidators: true
        });

        if (!genre) {
            throw httpError(404, 'Género no encontrado');
        }

        return genre;
    }

    // Eliminar un género si no tiene CDs asociados
    async delete(id) {
        const genre = await this.findOne(id);

        const cdsAsociados = await Cd.countDocuments({ genre: id });

        if (cdsAsociados > 0) {
            throw httpError(409, `No se puede eliminar: el género tiene ${cdsAsociados} CD(s) asociados`);
        }

        await genre.deleteOne();

        return genre;
    }
}

module.exports = GenresServices;
