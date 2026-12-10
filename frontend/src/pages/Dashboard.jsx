import { useEffect, useState } from 'react';

import { getDashboard } from '../services/dashboard';

import '../styles/admin.css';

const money = value => Number(value).toLocaleString(
    'es-MX',
    {
        style: 'currency',
        currency: 'MXN'
    }
);

export default function Dashboard({ user }) {

    const [stats, setStats] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');

    async function loadDashboard() {

        try {

            setLoading(true);
            setError('');

            const data = await getDashboard();

            setStats(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {

        loadDashboard();

    }, []);

    if (loading) {

        return (
            <main className="admin-page">
                <h1>Dashboard</h1>
                <p>Cargando indicadores...</p>
            </main>
        );
    }

    if (error) {

        return (
            <main className="admin-page">

                <h1>Dashboard</h1>

                <p className="admin-error">
                    {error}
                </p>

                <button onClick={loadDashboard}>
                    Reintentar
                </button>

            </main>
        );
    }

    if (!stats) {

        return (
            <main className="admin-page">
                <p>No hay información disponible.</p>
            </main>
        );
    }

    const indicators = [

        {
            label: 'CDs registrados',
            value: stats.totalCDs
        },

        {
            label: 'Existencias disponibles',
            value: stats.totalStock
        },

        {
            label: 'Clientes registrados',
            value: stats.totalClients
        },

        {
            label: 'Ventas registradas',
            value: stats.totalSales
        },

        {
            label: 'Ingresos por ventas entregadas',
            value: money(stats.totalIncome)
        },

        {
            label: 'Ventas pendientes',
            value: stats.pendingSales
        },

        {
            label: 'Ventas entregadas',
            value: stats.deliveredSales
        },

        {
            label: 'Ventas canceladas',
            value: stats.cancelledSales
        }
    ];

    if (
        user?.role === 'admin' &&
        stats.totalUsers !== undefined
    ) {

        indicators.push({

            label: 'Usuarios registrados',

            value: stats.totalUsers
        });
    }

    return (

        <main className="admin-page">

            <div className="dashboard-header">

                <div>

                    <h1>Dashboard</h1>

                    <p>
                        Bienvenido, {user?.name || user?.nombre || 'usuario'}
                    </p>

                </div>

                <button onClick={loadDashboard}>
                    Actualizar indicadores
                </button>

            </div>

            <section className="dashboard-grid">

                {indicators.map(item => (

                    <article
                        className="dashboard-card"
                        key={item.label}
                    >

                        <p>{item.label}</p>

                        <h2>{item.value}</h2>

                    </article>

                ))}

            </section>

            <section className="admin-panel">

                <h2>Estado de las ventas</h2>

                <div className="dashboard-status">

                    {[
                        ['Pendientes', stats.pendingSales, 'pending'],
                        ['Entregadas', stats.deliveredSales, 'delivered'],
                        ['Canceladas', stats.cancelledSales, 'cancelled']

                    ].map(([label, value, color]) => (

                        <div key={label}>

                            <div className="dashboard-status-label">

                                <span>{label}</span>

                                <strong>{value}</strong>

                            </div>

                            <div className="dashboard-progress">

                                <div
                                    className={color}
                                    style={{
                                        width: `${
                                            stats.totalSales
                                                ? value / stats.totalSales * 100
                                                : 0
                                        }%`
                                    }}
                                />

                            </div>

                        </div>

                    ))}

                </div>

            </section>

            <section className="admin-panel">

                <h2>Productos con existencias bajas</h2>

                {stats.lowStock.length === 0 ? (

                    <p>No existen productos con stock bajo.</p>

                ) : (

                    <div className="admin-table-container">

                        <table className="admin-table">

                            <thead>
                                <tr>
                                    <th>CD</th>
                                    <th>Existencias</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>

                            <tbody>

                                {stats.lowStock.map(cd => (

                                    <tr key={cd._id}>

                                        <td>{cd.title}</td>

                                        <td>{cd.stock}</td>

                                        <td>

                                            <span className="stock-warning">

                                                {cd.stock === 0
                                                    ? 'Agotado'
                                                    : 'Stock bajo'}

                                            </span>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

            <section className="admin-panel">

                <h2>Ventas recientes</h2>

                {stats.recentSales.length === 0 ? (

                    <p>Todavía no hay ventas registradas.</p>

                ) : (

                    <div className="admin-table-container">

                        <table className="admin-table">

                            <thead>
                                <tr>
                                    <th>Cliente</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                    <th>Fecha</th>
                                </tr>
                            </thead>

                            <tbody>

                                {stats.recentSales.map(sale => (

                                    <tr key={sale._id}>

                                        <td>
                                            {sale.client?.name ||
                                                'Cliente no disponible'}
                                        </td>

                                        <td>{money(sale.total)}</td>

                                        <td>{sale.status}</td>

                                        <td>

                                            {new Date(
                                                sale.createdAt
                                            ).toLocaleDateString('es-MX')}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

        </main>
    );
}