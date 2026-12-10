import { useState, useEffect } from 'react';

import { solicitar } from '../services/api';

import { getClients } from '../services/clientService';

import {
    getSales,
    getSale,
    createSale,
    updateSale,
    changeSaleStatus,
    deleteSale
} from '../services/saleService';

import '../styles/sale.css';

const money = value =>
    Number(value).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN'
    });

export default function Sales({ user }) {

    const [sales, setSales] = useState([]);
    const [clients, setClients] = useState([]);
    const [cds, setCds] = useState([]);

    const [client, setClient] = useState('');
    const [selectedCd, setSelectedCd] = useState('');
    const [quantity, setQuantity] = useState(1);

    const [details, setDetails] = useState([]);
    const [notes, setNotes] = useState('');

    const [selectedSale, setSelectedSale] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const isAdmin = user?.role === 'admin';

    const total = details.reduce(
        (sum, item) =>
            sum + Math.round(item.price * 100) * item.quantity,
        0
    ) / 100;

    async function loadData() {

        try {

            setLoading(true);

            const firstPage = await getClients('', 1, 100);

            const allClients = [...firstPage.data];

            for (
                let page = 2;
                page <= firstPage.pagination.totalPages;
                page++
            ) {

                const response = await getClients(
                    '',
                    page,
                    100
                );

                allClients.push(...response.data);
            }

            const [salesData, cdsData] = await Promise.all([
                getSales(),
                solicitar('/cds')
            ]);

            setSales(salesData);

            setClients(allClients);

            setCds(
                Array.isArray(cdsData)
                    ? cdsData
                    : cdsData.data || []
            );

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {

        loadData();

    }, []);

    useEffect(() => {

        if (!selectedSale) return;

        function closeOnEscape(event) {
            if (event.key === 'Escape') {
                setSelectedSale(null);
            }
        }

        window.addEventListener('keydown', closeOnEscape);

        return () => {
            window.removeEventListener('keydown', closeOnEscape);
        };

    }, [selectedSale]);

    function addCD() {

        setError('');

        const cd = cds.find(
            item => item._id === selectedCd
        );

        const amount = Number(quantity);

        if (!cd) {

            setError('Selecciona un CD');
            return;
        }

        if (!Number.isInteger(amount) || amount < 1) {

            setError('La cantidad debe ser un entero positivo');
            return;
        }

        const existing = details.find(
            item => item.cd === cd._id
        );

        const requested =
            (existing?.quantity || 0) + amount;

        if (requested > cd.stock) {

            setError('No hay existencias suficientes');
            return;
        }

        if (existing) {

            setDetails(previous =>
                previous.map(item =>

                    item.cd === cd._id
                        ? {
                            ...item,
                            quantity: requested
                        }
                        : item
                )
            );

        } else {

            setDetails(previous => [

                ...previous,

                {
                    cd: cd._id,
                    title: cd.title,
                    price: cd.price,
                    quantity: amount
                }
            ]);
        }

        setSelectedCd('');
        setQuantity(1);
    }

    function removeCD(id) {

        setDetails(previous =>
            previous.filter(item => item.cd !== id)
        );
    }

    async function handleSubmit(event) {

        event.preventDefault();

        setError('');
        setMessage('');

        if (!client) {

            setError('Selecciona un cliente');
            return;
        }

        if (details.length === 0) {

            setError('Agrega al menos un CD');
            return;
        }

        try {

            setSaving(true);

            await createSale({

                client,

                details: details.map(item => ({
                    cd: item.cd,
                    quantity: item.quantity
                })),

                notes
            });

            setMessage('Venta registrada correctamente');

            setClient('');
            setDetails([]);
            setNotes('');

            await loadData();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);
        }
    }

    async function showDetails(id) {

        try {

            setError('');

            const sale = await getSale(id);

            setSelectedSale(sale);

        } catch (error) {

            setError(error.message);
        }
    }

    async function handleStatus(id, status) {

        if (saving) return;

        if (!window.confirm(
            `¿Deseas cambiar la venta a ${status}?`
        )) {
            return;
        }

        try {

            setSaving(true);
            setError('');
            setMessage('');

            await changeSaleStatus(id, status);

            setMessage('Estado actualizado correctamente');

            setSelectedSale(null);

            await loadData();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);
        }
    }

    async function handleDelete(id) {

        if (!isAdmin || saving) return;

        if (!window.confirm('¿Eliminar esta venta?')) {
            return;
        }

        try {

            setSaving(true);
            setError('');
            setMessage('');

            await deleteSale(id);

            setMessage('Venta eliminada correctamente');

            setSelectedSale(null);

            await loadData();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);
        }
    }

    async function handleEdit(sale) {

        const newNotes = window.prompt(
            'Editar observaciones de la venta',
            sale.notes || ''
        );

        if (newNotes === null) return;

        try {

            setError('');
            setMessage('');

            await updateSale(sale._id, {
                notes: newNotes
            });

            setMessage('Venta actualizada correctamente');

            setSelectedSale(null);

            await loadData();

        } catch (error) {

            setError(error.message);
        }
    }

    return (

        <main className="sales-page">

            <h1>Administración de ventas</h1>

            {error && (
                <p className="sale-error" role="alert">
                    {error}
                </p>
            )}

            {message && (
                <p className="sale-success" role="status">
                    {message}
                </p>
            )}

            <section className="sale-panel">

                <h2>Registrar venta</h2>

                <form onSubmit={handleSubmit}>

                    <label>Cliente</label>

                    <select
                        value={client}
                        onChange={event =>
                            setClient(event.target.value)
                        }
                        required
                    >

                        <option value="">
                            Seleccionar cliente
                        </option>

                        {clients.map(item => (

                            <option
                                key={item._id}
                                value={item._id}
                            >
                                {item.name}
                            </option>

                        ))}

                    </select>

                    <div className="sale-product-form">

                        <div>

                            <label>CD</label>

                            <select
                                value={selectedCd}
                                onChange={event =>
                                    setSelectedCd(event.target.value)
                                }
                            >

                                <option value="">
                                    Seleccionar CD
                                </option>

                                {cds.map(cd => (

                                    <option
                                        key={cd._id}
                                        value={cd._id}
                                        disabled={cd.stock <= 0}
                                    >

                                        {cd.title} -
                                        {money(cd.price)} -
                                        Stock: {cd.stock}

                                    </option>

                                ))}

                            </select>

                        </div>

                        <div>

                            <label>Cantidad</label>

                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={quantity}
                                onChange={event =>
                                    setQuantity(event.target.value)
                                }
                            />

                        </div>

                        <button
                            type="button"
                            onClick={addCD}
                            disabled={saving}
                        >
                            Agregar CD
                        </button>

                    </div>

                    <div className="sale-table-container">

                        <table className="sale-table">

                            <thead>
                                <tr>
                                    <th>CD</th>
                                    <th>Precio</th>
                                    <th>Cantidad</th>
                                    <th>Subtotal</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>

                            <tbody>

                                {details.map(item => (

                                    <tr key={item.cd}>

                                        <td>{item.title}</td>

                                        <td>{money(item.price)}</td>

                                        <td>{item.quantity}</td>

                                        <td>
                                            {money(
                                                item.price *
                                                item.quantity
                                            )}
                                        </td>

                                        <td>

                                            <button
                                                type="button"
                                                className="sale-danger"
                                                onClick={() =>
                                                    removeCD(item.cd)
                                                }
                                            >
                                                Quitar
                                            </button>

                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                    {details.length === 0 && (
                        <p>No has agregado CDs.</p>
                    )}

                    <label>Observaciones</label>

                    <textarea
                        value={notes}
                        onChange={event =>
                            setNotes(event.target.value)
                        }
                    />

                    <div className="sale-total">

                        Total: {money(total)}

                    </div>

                    <button
                        type="submit"
                        disabled={saving || loading}
                    >

                        {saving
                            ? 'Procesando...'
                            : 'Registrar venta'}

                    </button>

                </form>

            </section>

            <section className="sale-panel">

                <h2>Ventas registradas</h2>

                {loading ? (

                    <p>Cargando ventas...</p>

                ) : sales.length === 0 ? (

                    <p>No se encontraron ventas.</p>

                ) : (

                    <div className="sale-table-container">

                        <table className="sale-table">

                            <thead>
                                <tr>
                                    <th>Cliente</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                    <th>Fecha</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>

                                {sales.map(sale => (

                                    <tr key={sale._id}>

                                        <td>
                                            {sale.client?.name ||
                                                'Cliente no disponible'}
                                        </td>

                                        <td>
                                            {money(sale.total)}
                                        </td>

                                        <td>

                                            <span className={
                                                `sale-status ${sale.status}`
                                            }>
                                                {sale.status}
                                            </span>

                                        </td>

                                        <td>
                                            {new Date(
                                                sale.createdAt
                                            ).toLocaleDateString('es-MX')}
                                        </td>

                                        <td>

                                            <div className="sale-actions">

                                                <button onClick={() =>
                                                    showDetails(sale._id)
                                                }>
                                                    Detalles
                                                </button>

                                                <button onClick={() =>
                                                    handleEdit(sale)
                                                }>
                                                    Editar
                                                </button>

                                                {sale.status === 'pendiente' && (

                                                    <>

                                                        <button
                                                            className="sale-delivered"
                                                            disabled={saving}
                                                            onClick={() =>
                                                                handleStatus(
                                                                    sale._id,
                                                                    'entregado'
                                                                )
                                                            }
                                                        >
                                                            Entregar
                                                        </button>

                                                        <button
                                                            className="sale-danger"
                                                            disabled={saving}
                                                            onClick={() =>
                                                                handleStatus(
                                                                    sale._id,
                                                                    'cancelado'
                                                                )
                                                            }
                                                        >
                                                            Cancelar
                                                        </button>

                                                    </>
                                                )}

                                                {isAdmin &&
                                                    sale.status === 'cancelado' && (

                                                    <button
                                                        className="sale-danger"
                                                        disabled={saving}
                                                        onClick={() =>
                                                            handleDelete(
                                                                sale._id
                                                            )
                                                        }
                                                    >
                                                        Eliminar
                                                    </button>
                                                )}

                                            </div>

                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>

            {selectedSale && (
                <div
                    className="sale-modal-backdrop"
                    onClick={() => setSelectedSale(null)}
                >
                    <section
                        className="sale-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="sale-modal-title"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="sale-modal-header">
                            <h2 id="sale-modal-title">Detalle de venta</h2>
                            <button
                                type="button"
                                className="sale-modal-close"
                                aria-label="Cerrar detalle de venta"
                                onClick={() => setSelectedSale(null)}
                                autoFocus
                            >
                                ×
                            </button>
                        </div>

                        <p>
                            Cliente: {selectedSale.client?.name || 'No disponible'}
                        </p>

                        <p>
                            Estado: {selectedSale.status}
                        </p>

                        <p>
                            Observaciones: {selectedSale.notes || 'Ninguna'}
                        </p>

                        <div className="sale-table-container">
                            <table className="sale-table">
                                <thead>
                                    <tr>
                                        <th>CD</th>
                                        <th>Cantidad</th>
                                        <th>Precio</th>
                                        <th>Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedSale.details.map((item, index) => (
                                        <tr key={index}>
                                            <td>
                                                {item.cd?.title ||
                                                    'CD no disponible'}
                                            </td>
                                            <td>{item.quantity}</td>
                                            <td>{money(item.price)}</td>
                                            <td>{money(item.subtotal)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <h3 className="sale-modal-total">
                            Total: {money(selectedSale.total)}
                        </h3>
                    </section>
                </div>
            )}

        </main>
    );
}