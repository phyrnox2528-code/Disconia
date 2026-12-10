
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/database');

const Artist = require('../models/Artists');
const Genre = require('../models/Genres');
const Cd = require('../models/Cds');
const seedClients = require('./clientSeed');
const seedSales = require('./saleSeed');
const seedAdmin = require('./adminSeed');

// Datos de artistas
const artistas = [
    {
        name: 'Nirvana',
        country: 'Estados Unidos',
        formedYear: 1987
    },
    {
        name: 'Queen',
        country: 'Reino Unido',
        formedYear: 1970
    },
    {
        name: 'Caifanes',
        country: 'México',
        formedYear: 1987
    },
    {
        name: 'Soda Stereo',
        country: 'Argentina',
        formedYear: 1982
    },
    {
        name: 'Radiohead',
        country: 'Reino Unido',
        formedYear: 1985
    }
];

// Datos de géneros
const generos = [
    {
        name: 'Grunge',
        description: 'Subgénero del rock alternativo.'
    },
    {
        name: 'Rock',
        description: 'Género musical basado en guitarras, bajo y batería.'
    },
    {
        name: 'Rock en español',
        description: 'Música rock interpretada en español.'
    },
    {
        name: 'Rock alternativo',
        description: 'Estilo de rock con influencias musicales diversas.'
    }
];

// Datos de CDs
const cds = [
    {
        title: 'Bleach',
        year: 1989,
        price: 220,
        stock: 8,
        artist: 'Nirvana',
        genre: 'Grunge'
    },
    {
        title: 'Nevermind',
        year: 1991,
        price: 280,
        stock: 15,
        artist: 'Nirvana',
        genre: 'Grunge'
    },
    {
        title: 'In Utero',
        year: 1993,
        price: 260,
        stock: 4,
        artist: 'Nirvana',
        genre: 'Grunge'
    },
    {
        title: 'A Night at the Opera',
        year: 1975,
        price: 350,
        stock: 10,
        artist: 'Queen',
        genre: 'Rock'
    },
    {
        title: 'News of the World',
        year: 1977,
        price: 290,
        stock: 6,
        artist: 'Queen',
        genre: 'Rock'
    },
    {
        title: 'The Game',
        year: 1980,
        price: 250,
        stock: 0,
        artist: 'Queen',
        genre: 'Rock'
    },
    {
        title: 'Caifanes',
        year: 1988,
        price: 230,
        stock: 12,
        artist: 'Caifanes',
        genre: 'Rock en español'
    },
    {
        title: 'El Silencio',
        year: 1992,
        price: 280,
        stock: 5,
        artist: 'Caifanes',
        genre: 'Rock en español'
    },
    {
        title: 'El Nervio del Volcán',
        year: 1994,
        price: 270,
        stock: 0,
        artist: 'Caifanes',
        genre: 'Rock en español'
    },
    {
        title: 'Signos',
        year: 1986,
        price: 240,
        stock: 7,
        artist: 'Soda Stereo',
        genre: 'Rock en español'
    },
    {
        title: 'Canción Animal',
        year: 1990,
        price: 320,
        stock: 14,
        artist: 'Soda Stereo',
        genre: 'Rock en español'
    },
    {
        title: 'Dynamo',
        year: 1992,
        price: 300,
        stock: 3,
        artist: 'Soda Stereo',
        genre: 'Rock en español'
    },
    {
        title: 'The Bends',
        year: 1995,
        price: 260,
        stock: 9,
        artist: 'Radiohead',
        genre: 'Rock alternativo'
    },
    {
        title: 'OK Computer',
        year: 1997,
        price: 340,
        stock: 11,
        artist: 'Radiohead',
        genre: 'Rock alternativo'
    },
    {
        title: 'In Rainbows',
        year: 2007,
        price: 360,
        stock: 0,
        artist: 'Radiohead',
        genre: 'Rock alternativo'
    }
];

// Buscar un registro o crearlo si no existe
async function obtenerOCrear(Modelo, filtro, datos) {
    const existente = await Modelo.findOne(filtro);

    if (existente) {
        return existente;
    }

    return Modelo.create(datos);
}

// Cargar los datos de prueba
async function seed() {

    try {

        await connectDB();

        console.log('Cargando datos del catálogo...');

        const artistasMap = new Map();
        const generosMap = new Map();

        // Registrar artistas
        for (const artista of artistas) {

            const resultado = await obtenerOCrear(
                Artist,
                { name: artista.name },
                artista
            );

            artistasMap.set(artista.name, resultado._id);
        }

        // Registrar géneros
        for (const genero of generos) {

            const resultado = await obtenerOCrear(
                Genre,
                { name: genero.name },
                genero
            );

            generosMap.set(genero.name, resultado._id);
        }

        // Registrar CDs con sus relaciones
        for (const cd of cds) {

            const datos = {
                ...cd,
                artist: artistasMap.get(cd.artist),
                genre: generosMap.get(cd.genre)
            };

            await obtenerOCrear(
                Cd,
                {
                    title: datos.title,
                    artist: datos.artist
                },
                datos
            );
        }

        console.log('Datos del catálogo cargados correctamente.');
        console.log('Artistas procesados: ' + artistas.length);
        console.log('Géneros procesados: ' + generos.length);
        console.log('CDs procesados: ' + cds.length);

        console.log('Cargando datos de clientes y ventas...');
        await seedClients();
        await seedSales();
        console.log('Clientes y ventas de prueba cargados correctamente.');
        await seedAdmin();

    } catch (error) {

        console.error('Error al cargar los datos:', error.message);
        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }
}

seed();