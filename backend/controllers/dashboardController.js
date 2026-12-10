const DashboardService = require(
    '../services/dashboardService'
);

const service = new DashboardService();

async function getStats(req, res) {

    try {

        const data = await service.getStats(
            req.user.role
        );

        res.json(data);

    } catch (error) {

        res.status(500).json({
            message: 'No se pudieron obtener los indicadores'
        });
    }
}

module.exports = {
    getStats
};