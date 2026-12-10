import { useEffect, useState } from 'react';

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

import ModalCatalogo from '../components/ModalCatalogo';
import ConfirmarEliminacion from '../components/ConfirmarEliminacion';
import '../catalogo.css';
import '../styles/sale.css';

const money = value => Number(value).toLocaleString('es-MX', {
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
    const [saleFormOpen, setSaleFormOpen] = useState(false);
    const [notesEdit, setNotesEdit] = useState(null);
    const [pendingStatus, setPendingStatus] = useState(null);
    const [saleToDelete, setSaleToDelete] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');
    const [notesError, setNotesError] = useState('');
    const [statusError, setStatusError] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [message, setMessage] = useState('');

    const isAdmin = user?.role === 'admin';

    const total = details.reduce(
        (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
        0
    ) / 100;

    async function loadData() {
        try {
            setLoading(true);
            setError('');

            const firstPage = await getClients('', 1, 100);
            const allClients = [...firstPage.data];

            for (let page = 2; page <= firstPage.pagination.totalPages; page++) {
                const response = await getClients('', page, 100);
                allClients.push(...response.data);
            }

            const [salesData, cdsData] = await Promise.all([
                getSales(),
                solicitar('/cds')
            ]);

            setSales(salesData);
            setClients(allClients);
            setCds(Array.isArray(cdsData) ? cdsData : cdsData.data || []);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const timeout = window.setTimeout(loadData, 0);
        return () => window.clearTimeout(timeout);
    }, []);

    useEffect(() => {
        if (!selectedSale) return undefined;

        function closeOnEscape(event) {
            if (event.key === 'Escape') setSelectedSale(null);
        }

        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [selectedSale]);

    function openSaleForm() {
        setFormError('');
        setError('');
        setMessage('');
        setSaleFormOpen(true);
    }

    function closeSaleForm() {
        if (saving) return;
        setSaleFormOpen(false);
        setClient('');
        setSelectedCd('');
        setQuantity(1);
        setDetails([]);
        setNotes('');
        setFormError('');
    }

    function addCD() {
        setFormError('');

        const cd = cds.find(item => item._id === selectedCd);
        const amount = Number(quantity);

        if (!cd) {
            setFormError('Selecciona un CD.');
            return;
        }

        if (!Number.isInteger(amount) || amount < 1) {
            setFormError('La cantidad debe ser un entero positivo.');
            return;
        }

        const existing = details.find(item => item.cd === cd._id);
        const requested = (existing?.quantity || 0) + amount;

        if (requested > cd.stock) {
            setFormError('No hay existencias suficientes.');
            return;
        }

        if (existing) {
            setDetails(previous => previous.map(item => (
                item.cd === cd._id
                    ? { ...item, quantity: requested }
                    : item
            )));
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
        setDetails(previous => previous.filter(item => item.cd !== id));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setFormError('');

        if (!client) {
            setFormError('Selecciona un cliente.');
            return;
        }

        if (details.length === 0) {
            setFormError('Agrega al menos un CD.');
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

            setMessage('Venta registrada correctamente.');
            setSaleFormOpen(false);
            setClient('');
            setDetails([]);
            setNotes('');
            await loadData();
        } catch (requestError) {
            setFormError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    async function showDetails(id) {
        try {
            setError('');
            const sale = await getSale(id);
            setSelectedSale(sale);
        } catch (requestError) {
            setError(requestError.message);
        }
    }

    async function confirmStatusChange() {
        if (!pendingStatus || saving) return;

        try {
            setSaving(true);
            setStatusError('');
            setError('');
            setMessage('');

            await changeSaleStatus(pendingStatus.id, pendingStatus.status);
            setPendingStatus(null);
            setSelectedSale(null);
            setMessage('Estado actualizado correctamente.');
            await loadData();
        } catch (requestError) {
            setStatusError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    async function confirmDelete() {
        if (!isAdmin || !saleToDelete || deleting) return;

        try {
            setDeleting(true);
            setDeleteError('');
            setError('');
            setMessage('');

            await deleteSale(saleToDelete._id);
            setSaleToDelete(null);
            setSelectedSale(null);
            setMessage('Venta eliminada correctamente.');
            await loadData();
        } catch (requestError) {
            setDeleteError(requestError.message);
        } finally {
            setDeleting(false);
        }
    }

    async function saveNotes(event) {
        event.preventDefault();
        if (!notesEdit || saving) return;

        try {
            setSaving(true);
            setNotesError('');
            setError('');
            setMessage('');

            await updateSale(notesEdit.sale._id, { notes: notesEdit.value });
            setNotesEdit(null);
            setSelectedSale(null);
            setMessage('Venta actualizada correctamente.');
            await loadData();
        } catch (requestError) {
            setNotesError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <main className="catalogo-vista sales-page">
            <div className="encabezado-catalogo sales-header">
                <h1>Administración de ventas</h1>
                <button
                    type="button"
                    className="boton-primario"
                    onClick={openSaleForm}
                    disabled={loading}
                >
                    Nueva venta
                </button>
            </div>

            {error && <p className="mensaje mensaje-error" role="alert">{error}</p>}
            {message && <p className="mensaje" role="status">{message}</p>}

            <section className="tarjeta-catalogo sales-list">
                <div className="encabezado-tabla">
                    <h2>Ventas registradas</h2>
                    <span className="contador-registros">
                        {sales.length} {sales.length === 1 ? 'registro' : 'registros'}
                    </span>
                </div>

                {loading ? (
                    <p className="mensaje" role="status">Cargando ventas...</p>
                ) : sales.length === 0 ? (
                    <p className="catalogo-vacio">No se encontraron ventas.</p>
                ) : (
                    <div className="tabla-contenedor">
                        <table className="tabla-datos">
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
                                        <td>{sale.client?.name || 'Cliente no disponible'}</td>
                                        <td>{money(sale.total)}</td>
                                        <td>
                                            <span className="sale-status">{sale.status}</span>
                                        </td>
                                        <td>{new Date(sale.createdAt).toLocaleDateString('es-MX')}</td>
                                        <td>
                                            <div className="acciones-tabla">
                                                <button
                                                    type="button"
                                                    className="boton-secundario"
                                                    onClick={() => showDetails(sale._id)}
                                                >
                                                    Detalles
                                                </button>
                                                <button
                                                    type="button"
                                                    className="boton-secundario"
                                                    onClick={() => {
                                                        setNotesError('');
                                                        setNotesEdit({ sale, value: sale.notes || '' });
                                                    }}
                                                >
                                                    Editar
                                                </button>
                                                {sale.status === 'pendiente' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="boton-secundario"
                                                            disabled={saving}
                                                            onClick={() => {
                                                                setStatusError('');
                                                                setPendingStatus({ id: sale._id, status: 'entregado' });
                                                            }}
                                                        >
                                                            Entregar
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="boton-peligro"
                                                            disabled={saving}
                                                            onClick={() => {
                                                                setStatusError('');
                                                                setPendingStatus({ id: sale._id, status: 'cancelado' });
                                                            }}
                                                        >
                                                            Cancelar
                                                        </button>
                                                    </>
                                                )}
                                                {isAdmin && sale.status === 'cancelado' && (
                                                    <button
                                                        type="button"
                                                        className="boton-peligro"
                                                        disabled={saving}
                                                        onClick={() => {
                                                            setDeleteError('');
                                                            setSaleToDelete(sale);
                                                        }}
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

            {saleFormOpen && (
                <ModalCatalogo
                    titulo="Nueva venta"
                    bloqueado={saving}
                    onCerrar={closeSaleForm}
                >
                    <form className="sale-form" onSubmit={handleSubmit} noValidate>
                        {formError && <p className="mensaje mensaje-error" role="alert">{formError}</p>}

                        <label className="campo-formulario" htmlFor="sale-client">
                            Cliente
                            <select
                                id="sale-client"
                                value={client}
                                onChange={event => setClient(event.target.value)}
                                required
                            >
                                <option value="">Seleccionar cliente</option>
                                {clients.map(item => (
                                    <option key={item._id} value={item._id}>{item.name}</option>
                                ))}
                            </select>
                        </label>

                        <div className="sale-product-form">
                            <label className="campo-formulario" htmlFor="sale-cd">
                                CD
                                <select
                                    id="sale-cd"
                                    value={selectedCd}
                                    onChange={event => setSelectedCd(event.target.value)}
                                >
                                    <option value="">Seleccionar CD</option>
                                    {cds.map(cd => (
                                        <option key={cd._id} value={cd._id} disabled={cd.stock <= 0}>
                                            {cd.title} — {money(cd.price)} — Stock: {cd.stock}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="campo-formulario" htmlFor="sale-quantity">
                                Cantidad
                                <input
                                    id="sale-quantity"
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={quantity}
                                    onChange={event => setQuantity(event.target.value)}
                                />
                            </label>

                            <button type="button" className="boton-secundario" onClick={addCD} disabled={saving}>
                                Agregar CD
                            </button>
                        </div>

                        <div className="tabla-contenedor">
                            <table className="tabla-datos sale-detail-table">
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
                                            <td>{money(item.price * item.quantity)}</td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="boton-peligro"
                                                    onClick={() => removeCD(item.cd)}
                                                >
                                                    Quitar
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {details.length === 0 && <p>No has agregado CDs.</p>}

                        <label className="campo-formulario" htmlFor="sale-notes">
                            Observaciones
                            <textarea
                                id="sale-notes"
                                value={notes}
                                onChange={event => setNotes(event.target.value)}
                            />
                        </label>

                        <p className="sale-total">Total: {money(total)}</p>

                        <div className="acciones-formulario">
                            <button type="submit" disabled={saving || loading}>
                                {saving ? 'Guardando...' : 'Guardar'}
                            </button>
                            <button
                                type="button"
                                className="boton-secundario"
                                onClick={closeSaleForm}
                                disabled={saving}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </ModalCatalogo>
            )}

            {selectedSale && (
                <ModalCatalogo
                    titulo="Detalle de venta"
                    onCerrar={() => setSelectedSale(null)}
                >
                    <div className="sale-details">
                        <p>Cliente: {selectedSale.client?.name || 'No disponible'}</p>
                        <p>Estado: {selectedSale.status}</p>
                        <p>Observaciones: {selectedSale.notes || 'Ninguna'}</p>

                        <div className="tabla-contenedor">
                            <table className="tabla-datos sale-detail-table">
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
                                            <td>{item.cd?.title || 'CD no disponible'}</td>
                                            <td>{item.quantity}</td>
                                            <td>{money(item.price)}</td>
                                            <td>{money(item.subtotal)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <h3 className="sale-modal-total">Total: {money(selectedSale.total)}</h3>
                        <div className="acciones-formulario">
                            <button
                                type="button"
                                className="boton-secundario"
                                onClick={() => setSelectedSale(null)}
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </ModalCatalogo>
            )}

            {notesEdit && (
                <ModalCatalogo
                    titulo="Editar observaciones"
                    bloqueado={saving}
                    onCerrar={() => setNotesEdit(null)}
                >
                    <form className="sale-notes-form" onSubmit={saveNotes}>
                        {notesError && <p className="mensaje mensaje-error" role="alert">{notesError}</p>}
                        <label className="campo-formulario" htmlFor="edit-sale-notes">
                            Observaciones
                            <textarea
                                id="edit-sale-notes"
                                value={notesEdit.value}
                                onChange={event => setNotesEdit(previous => ({
                                    ...previous,
                                    value: event.target.value
                                }))}
                            />
                        </label>
                        <div className="acciones-formulario">
                            <button type="submit" disabled={saving}>
                                {saving ? 'Guardando...' : 'Guardar'}
                            </button>
                            <button
                                type="button"
                                className="boton-secundario"
                                onClick={() => setNotesEdit(null)}
                                disabled={saving}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </ModalCatalogo>
            )}

            {pendingStatus && (
                <ModalCatalogo
                    titulo="Confirmar cambio de estado"
                    bloqueado={saving}
                    onCerrar={() => setPendingStatus(null)}
                >
                    {statusError && <p className="mensaje mensaje-error" role="alert">{statusError}</p>}
                    <p>¿Deseas cambiar la venta al estado “{pendingStatus.status}”?</p>
                    <div className="acciones-formulario">
                        <button type="button" onClick={confirmStatusChange} disabled={saving}>
                            {saving ? 'Guardando...' : 'Confirmar'}
                        </button>
                        <button
                            type="button"
                            className="boton-secundario"
                            onClick={() => setPendingStatus(null)}
                            disabled={saving}
                        >
                            Cancelar
                        </button>
                    </div>
                </ModalCatalogo>
            )}

            {saleToDelete && (
                <ConfirmarEliminacion
                    nombre={`${saleToDelete.client?.name || 'cliente no disponible'} — ${money(saleToDelete.total)}`}
                    eliminando={deleting}
                    error={deleteError}
                    onConfirmar={confirmDelete}
                    onCancelar={() => {
                        if (!deleting) {
                            setSaleToDelete(null);
                            setDeleteError('');
                        }
                    }}
                />
            )}
        </main>
    );
}
