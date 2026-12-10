const Sale = require('../models/Sales');
const Client = require('../models/Client');
const CD = require('../models/Cds');

const SaleService = require(
    '../services/salesService'
);

const service = new SaleService();

async function seedSales() {

    await Sale.init();

    const emails = [
        'juan@example.com',
        'maria@example.com',
        'carlos@example.com'
    ];

    for (let i = 0; i < emails.length; i++) {

        const seedKey = `disconia-sale-${i + 1}`;

        const exists = await Sale.exists({
            seedKey
        });

        if (exists) {
            continue;
        }

        const client = await Client.findOne({
            email: emails[i]
        });

        const cd = await CD.findOne({
            stock: { $gte: 1 }
        });

        if (!client || !cd) {

            console.log(
                'No hay clientes o CDs suficientes'
            );

            continue;
        }

        await service.create({

            client: client._id,

            details: [
                {
                    cd: cd._id,
                    quantity: 1
                }
            ],

            notes: 'Venta de prueba'

        }, seedKey);
    }

    console.log('Ventas de prueba incorporadas');
}

module.exports = seedSales;