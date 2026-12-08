
const httpError = require('../utils/httpError');
const Cd = require('../models/Cds');
const Artist = require('../models/Artists');
const Genre = require('../models/Genres');
const Order = require('../models/Orders');

class CdsServices {

    // Obtener todos los CDs
    a
// Obtener CDs con búsqueda, filtros y paginación
async find(query = {}) {

    const {
        search = '', artist, genre, year, minPrice, maxPrice, inStock, page = 1,  limit = 10  } = query;

    const currentPage = Number(page);
    const pageLimit = Number(limit);

    // Validar la paginación
    if (!Number.isInteger(currentPage) || currentPage < 1) {
        throw httpError(400, 'Página no válida');
    }

    if (!Number.isInteger(pageLimit) || pageLimit < 1 || pageLimit > 50) {
        throw httpError(400, 'El límite debe estar entre 1 y 50');
    }

    const filters = {};

    // Buscar por título
    if (typeof search !== 'string') {
        throw httpError(400, 'Búsqueda no válida');
    }

    if (search.trim()) {
        const text = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            '\\$&'
        );

        filters.title = {
            $regex: text,
            $options: 'i'
        };
    }

    // Filtrar por artista
    if (artist) {
        if (typeof artist !== 'string' || !/^[a-fA-F0-9]{24}$/.test(artist)) {
            throw httpError(400, 'Artista no válido');
        }

        filters.artist = artist;
    }

    // Filtrar por género
    if (genre) {
        if (typeof genre !== 'string' || !/^[a-fA-F0-9]{24}$/.test(genre)) {
            throw httpError(400, 'Género no válido');
        }

        filters.genre = genre;
    }

    // Filtrar por año
    if (year) {
        const selectedYear = Number(year);

        if (!Number.isInteger(selectedYear) ||
            selectedYear < 1950 ||
            selectedYear > new Date().getFullYear()) {
            throw httpError(400, 'Año no válido');
        }

        filters.year = selectedYear;
    }

    // Filtrar por precio mínimo
    if (minPrice !== undefined && minPrice !== '') {
        const minimum = Number(minPrice);

        if (!Number.isFinite(minimum) || minimum < 0) {
            throw httpError(400, 'Precio mínimo no válido');
        }

        filters.price = { $gte: minimum };
    }

    // Filtrar por precio máximo
    if (maxPrice !== undefined && maxPrice !== '') {
        const maximum = Number(maxPrice);

        if (!Number.isFinite(maximum) || maximum < 0) {
            throw httpError(400, 'Precio máximo no válido');
        }

        filters.price = {
            ...filters.price,
            $lte: maximum
        };
    }

    // Validar el rango de precios
    if (filters.price?.$gte > filters.price?.$lte) {
        throw httpError(400, 'Rango de precios no válido');
    }

    // Filtrar por disponibilidad
    if (inStock === 'true') {
        filters.stock = { $gt: 0 };
    } else if (inStock === 'false') {
        filters.stock = 0;
    } else if (inStock !== undefined && inStock !== '') {
        throw httpError(400, 'Filtro de stock no válido');
    }

    // Contar los CDs encontrados
    const total = await Cd.countDocuments(filters);

    // Obtener los CDs de la página solicitada
    const data = await Cd.find(filters)
        .populate('artist')
        .populate('genre')
        .sort({ title: 1, _id: 1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit);

    return {
        data,
        page: currentPage,
        limit: pageLimit,
        total,
        totalPages: Math.ceil(total / pageLimit)
    };
}


    // Encontrar un CD por ID
    async findOne(id) {
        const cd = await Cd.findById(id)
            .populate('artist')
            .populate('genre');

        if (!cd) {
            throw httpError(404, 'CD no encontrado');
        }

        return cd;
    }

    // Validar que el artista y el género existan
    async validateReferences(data) {
        if (data.artist) {
            const artist = await Artist.findById(data.artist);

            if (!artist) {
                throw httpError(404, 'Artista no encontrado');
            }
        }

        if (data.genre) {
            const genre = await Genre.findById(data.genre);

            if (!genre) {
                throw httpError(404, 'Género no encontrado');
            }
        }
    }

    // Crear un nuevo CD
    async create(data) {
        await this.validateReferences(data);

        const cd = await Cd.create(data);

        return this.findOne(cd._id);
    }

    // Actualizar un CD
    async update(id, changes) {
        await this.findOne(id);
        await this.validateReferences(changes);

        const cd = await Cd.findByIdAndUpdate(id, changes, {
            new: true,
            runValidators: true
        });

        if (!cd) {
            throw httpError(404, 'CD no encontrado');
        }

        return this.findOne(cd._id);
    }

    // Eliminar un CD si no tiene ventas asociadas
    async delete(id) {
        const cd = await this.findOne(id);

        const ventasAsociadas = await Order.countDocuments({
            'items.cd': id
        });

        if (ventasAsociadas > 0) {
            throw httpError(409, 'No se puede eliminar: el CD tiene ventas asociadas');
        }

        await cd.deleteOne();

        return cd;
    }
}

module.exports = CdsServices;
