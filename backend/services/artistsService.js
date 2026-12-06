const httpError = require('../utils/httpError');
const Artist = require('../models/Artists');
const Cd = require('../models/Cds');

class ArtistsServices {

    async find() {
        return Artist.find().sort({ name: 1 });
    }

    // Encontrar un artista por ID
    async findOne(id) {
        const artist = await Artist.findById(id);
        if (!artist) throw httpError(404, 'Artista no encontrado');
        return artist;
    }

    // Crear un nuevo artista
    async create(data) {
        return Artist.create(data);
    }

    // Actualizar un artista
    async update(id, changes) {
        const artist = await Artist.findByIdAndUpdate(id, changes, {
            new: true,
            runValidators: true
        });

        if (!artist) throw httpError(404, 'Artista no encontrado');
        return artist;
    }

    // Borrar un artista (no se puede si tiene CDs asociados)
    async delete(id) {
        const artist = await this.findOne(id);

        const cdsAsociados = await Cd.countDocuments({ artist: id });
        if (cdsAsociados > 0) {
            throw httpError(409, `No se puede eliminar: el artista tiene ${cdsAsociados} CD(s) asociados`);
        }

        await artist.deleteOne();
        return artist;
    }
}

module.exports = ArtistsServices;