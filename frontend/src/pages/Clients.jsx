import { useEffect, useState } from 'react';

import {
    getClients,
    createClient,
    updateClient,
    deleteClient
} from '../services/clientService';

import ModalCatalogo from '../components/ModalCatalogo';
import ConfirmarEliminacion from '../components/ConfirmarEliminacion';
import '../catalogo.css';
import '../styles/clients.css';

const initialForm = {
    name: '',
    email: '',
    phone: '',
    address: ''
};

export default function Clients({ user }) {
    const [clients, setClients] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [clientToDelete, setClientToDelete] = useState(null);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [formError, setFormError] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [revision, setRevision] = useState(0);

    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        let active = true;

        async function loadClients() {
            try {
                setLoading(true);
                setError('');

                const response = await getClients(search, page, 10);
                if (!active) return;

                setClients(response.data);
                const pages = Math.max(1, response.pagination.totalPages);
                setTotalPages(pages);
                setTotal(response.pagination.total);

                if (page > pages) setPage(pages);
            } catch (requestError) {
                if (active) {
                    setError(requestError.message);
                    setClients([]);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadClients();
        return () => { active = false; };
    }, [search, page, revision]);

    function openNewForm() {
        setEditingId(null);
        setForm(initialForm);
        setFormError('');
        setError('');
        setMessage('');
        setFormOpen(true);
    }

    function handleEdit(client) {
        setEditingId(client._id);
        setForm({
            name: client.name,
            email: client.email,
            phone: client.phone || '',
            address: client.address || ''
        });
        setFormError('');
        setError('');
        setMessage('');
        setFormOpen(true);
    }

    function closeForm() {
        if (saving) return;
        setFormOpen(false);
        setEditingId(null);
        setForm(initialForm);
        setFormError('');
    }

    function handleChange(event) {
        const { name, value } = event.target;
        setForm(previous => ({ ...previous, [name]: value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setFormError('');

        if (!form.name.trim() || !form.email.trim()) {
            setFormError('El nombre y el correo son obligatorios.');
            return;
        }

        try {
            setSaving(true);
            if (editingId) {
                await updateClient(editingId, form);
                setMessage('Cliente actualizado correctamente.');
            } else {
                await createClient(form);
                setMessage('Cliente registrado correctamente.');
            }

            setFormOpen(false);
            setEditingId(null);
            setForm(initialForm);
            setRevision(previous => previous + 1);
        } catch (requestError) {
            setFormError(requestError.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!isAdmin || !clientToDelete || deleting) return;

        try {
            setDeleting(true);
            setDeleteError('');
            setError('');
            setMessage('');

            await deleteClient(clientToDelete._id);
            setClientToDelete(null);
            setMessage('Cliente eliminado correctamente.');
            setRevision(previous => previous + 1);
        } catch (requestError) {
            setDeleteError(requestError.message);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <main className="catalogo-vista clients-page">
            <div className="encabezado-catalogo clients-header">
                <h1>Administración de clientes</h1>
                <button
                    type="button"
                    className="boton-primario"
                    onClick={openNewForm}
                >
                    Nuevo cliente
                </button>
            </div>

            <div className="clients-summary">
                <span className="contador-registros">Total de clientes: {total}</span>
            </div>

            {error && <p className="mensaje mensaje-error" role="alert">{error}</p>}
            {message && <p className="mensaje" role="status">{message}</p>}

            <section className="tarjeta-catalogo clients-list">
                <div className="encabezado-tabla">
                    <h2>Clientes registrados</h2>
                    <span className="contador-registros">
                        {total} {total === 1 ? 'registro' : 'registros'}
                    </span>
                </div>

                <label className="clients-search">
                    Buscar clientes
                    <input
                        type="search"
                        aria-label="Buscar clientes"
                        placeholder="Buscar por nombre, correo o teléfono..."
                        value={search}
                        onChange={event => {
                            setSearch(event.target.value);
                            setPage(1);
                        }}
                    />
                </label>

                {loading ? (
                    <p className="mensaje" role="status">Cargando clientes...</p>
                ) : clients.length === 0 ? (
                    <p className="catalogo-vacio">
                        {error ? 'No se pudo completar la consulta' : 'No se encontraron clientes'}
                    </p>
                ) : (
                    <div className="tabla-contenedor">
                        <table className="tabla-datos">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Teléfono</th>
                                    <th>Dirección</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clients.map(client => (
                                    <tr key={client._id}>
                                        <td>{client.name}</td>
                                        <td>{client.email}</td>
                                        <td>{client.phone}</td>
                                        <td>{client.address}</td>
                                        <td>
                                            <div className="acciones-tabla">
                                                <button
                                                    type="button"
                                                    className="boton-secundario"
                                                    onClick={() => handleEdit(client)}
                                                >
                                                    Editar
                                                </button>
                                                {isAdmin && (
                                                    <button
                                                        type="button"
                                                        className="boton-peligro"
                                                        onClick={() => {
                                                            setClientToDelete(client);
                                                            setDeleteError('');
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

                <nav className="paginacion" aria-label="Paginación de clientes">
                    <button
                        type="button"
                        className="boton-secundario"
                        disabled={page <= 1 || loading}
                        onClick={() => setPage(previous => previous - 1)}
                    >
                        Anterior
                    </button>
                    <span>Página {page} de {totalPages}</span>
                    <button
                        type="button"
                        className="boton-secundario"
                        disabled={page >= totalPages || loading}
                        onClick={() => setPage(previous => previous + 1)}
                    >
                        Siguiente
                    </button>
                </nav>
            </section>

            {formOpen && (
                <ModalCatalogo
                    titulo={editingId ? 'Editar cliente' : 'Nuevo cliente'}
                    bloqueado={saving}
                    onCerrar={closeForm}
                >
                    <form className="client-form" onSubmit={handleSubmit} noValidate>
                        {formError && <p className="mensaje mensaje-error" role="alert">{formError}</p>}

                        <label className="campo-formulario" htmlFor="client-name">
                            Nombre
                            <input
                                id="client-name"
                                name="name"
                                type="text"
                                autoComplete="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="campo-formulario" htmlFor="client-email">
                            Correo electrónico
                            <input
                                id="client-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="campo-formulario" htmlFor="client-phone">
                            Teléfono
                            <input
                                id="client-phone"
                                name="phone"
                                type="tel"
                                autoComplete="tel"
                                value={form.phone}
                                onChange={handleChange}
                            />
                        </label>

                        <label className="campo-formulario" htmlFor="client-address">
                            Dirección
                            <input
                                id="client-address"
                                name="address"
                                type="text"
                                autoComplete="street-address"
                                value={form.address}
                                onChange={handleChange}
                            />
                        </label>

                        <div className="acciones-formulario">
                            <button type="submit" disabled={saving}>
                                {saving ? 'Guardando...' : 'Guardar'}
                            </button>
                            <button
                                type="button"
                                className="boton-secundario"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </ModalCatalogo>
            )}

            {clientToDelete && (
                <ConfirmarEliminacion
                    nombre={clientToDelete.name}
                    eliminando={deleting}
                    error={deleteError}
                    onConfirmar={handleDelete}
                    onCancelar={() => {
                        if (!deleting) {
                            setClientToDelete(null);
                            setDeleteError('');
                        }
                    }}
                />
            )}
        </main>
    );
}
