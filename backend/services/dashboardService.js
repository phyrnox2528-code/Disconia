const CD = require('../models/Cds');
const Client = require('../models/Client');
const Sale = require('../models/Sales');
const User = require('../models/Users');

class DashboardService {

    async getStats(role) {

        const [
            totalCDs,
            totalClients,
            totalSales,
            stockResult,
            salesByStatus,
            incomeResult,
            lowStock,
            recentSales

        ] = await Promise.all([

            CD.countDocuments(),

            Client.countDocuments(),

            Sale.countDocuments(),

            CD.aggregate([
                {
                    $group: {
                        _id: null,
                        total: { $sum: '$stock' }
                    }
                }
            ]),

            Sale.aggregate([
                {
                    $group: {
                        _id: '$status',
                        total: { $sum: 1 }
                    }
                }
            ]),

            Sale.aggregate([
                {
                    $match: {
                        status: 'entregado'
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: {
                                $round: [
                                    { $multiply: ['$total', 100] },
                                    0
                                ]
                            }
                        }
                    }
                }
            ]),

            CD.find({
                stock: { $lte: 5 }
            })
                .select('title stock')
                .sort({ stock: 1 })
                .limit(10),

            Sale.find()
                .select('client total status createdAt')
                .populate('client', 'name')
                .sort({ createdAt: -1 })
                .limit(5)
        ]);

        const status = {

            pendiente: 0,

            entregado: 0,

            cancelado: 0
        };

        for (const item of salesByStatus) {

            status[item._id] = item.total;
        }

        const result = {

            totalCDs,

            totalClients,

            totalSales,

            totalStock: stockResult[0]?.total || 0,

            totalIncome: (incomeResult[0]?.total || 0) / 100,

            pendingSales: status.pendiente,

            deliveredSales: status.entregado,

            cancelledSales: status.cancelado,

            lowStock,

            recentSales
        };

        if (role === 'admin') {

            result.totalUsers =
                await User.countDocuments();
        }

        return result;
    }
}

module.exports = DashboardService;