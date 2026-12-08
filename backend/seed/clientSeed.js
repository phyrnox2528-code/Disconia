const Client = require('../models/clientModel');

const clients = [
    {
        name: 'Juan Pérez',
        email: 'juan@example.com',
        phone: '4761000001',
        address: 'Purísima del Rincón'
    },
    {
        name: 'María López',
        email: 'maria@example.com',
        phone: '4761000002',
        address: 'San Francisco del Rincón'
    },
    {
        name: 'Carlos García',
        email: 'carlos@example.com',
        phone: '4761000003',
        address: 'León'
    },
    {
        name: 'Ana Martínez',
        email: 'ana@example.com',
        phone: '4761000004',
        address: 'Guanajuato'
    },
    {
        name: 'Luis Hernández',
        email: 'luis@example.com',
        phone: '4761000005',
        address: 'Irapuato'
    },
    {
        name: 'Sofía Ramírez',
        email: 'sofia@example.com',
        phone: '4761000006',
        address: 'León'
    },
    {
        name: 'Diego Torres',
        email: 'diego@example.com',
        phone: '4761000007',
        address: 'Silao'
    },
    {
        name: 'Valeria Sánchez',
        email: 'valeria@example.com',
        phone: '4761000008',
        address: 'Guanajuato'
    },
    {
        name: 'Miguel Flores',
        email: 'miguel@example.com',
        phone: '4761000009',
        address: 'Purísima del Rincón'
    },
    {
        name: 'Laura González',
        email: 'laura@example.com',
        phone: '4761000010',
        address: 'San Francisco del Rincón'
    },
    {
        name: 'Daniel Rodríguez',
        email: 'daniel@example.com',
        phone: '4761000011',
        address: 'León'
    },
    {
        name: 'Andrea Morales',
        email: 'andrea@example.com',
        phone: '4761000012',
        address: 'Irapuato'
    }
];

async function seedClients() {

    await Client.init();

    for (const client of clients) {

        await Client.updateOne(
            { email: client.email },
            { $setOnInsert: client },
            {
                upsert: true,
                runValidators: true
            }
        );
    }

    console.log(
        'Clientes de prueba incorporados correctamente'
    );
}

module.exports = seedClients;