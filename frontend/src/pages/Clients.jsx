import { useState, useEffect } from 'react';

import {
    getClients,
    createClient,
    updateClient,
    deleteClient
} from '../services/clientService';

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

    const [search, setSearch] = useState('');

    const [page, setPage] = useState(1);

    const [totalPages, setTotalPages] = useState(1);

    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');

    const [message, setMessage] = useState('');

    const [revision, setRevision] = useState(0);

    const isAdmin = user?.role === 'admin';

    // Cargar clientes

    useEffect(() => {

        let active = true;

        async function loadClients() {

            try {

                setLoading(true);
                setError('');

                const response = await getClients(
                    search,
                    page,
                    10
                );

                if (!active) return;

                setClients(response.data);

                const pages = Math.max(
                    1,
                    response.pagination.totalPages
                );

                setTotalPages(pages);
                setTotal(response.pagination.total);

                if (page > pages) {
                    setPage(pages);
                }

            } catch (error) {

                if (active) {
                    setError(error.message);
                    setClients([]);
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }

        loadClients();

        return () => {
            active = false;
        };

    }, [search, page, revision]);

    // Actualizar formulario

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Registrar o editar cliente

    async function handleSubmit(event) {

        event.preventDefault();

        setError('');
        setMessage('');

        if (!form.name.trim() || !form.email.trim()) {

            setError(
                'El nombre y correo son obligatorios'
            );

            return;
        }

        try {

            setSaving(true);

            if (editingId) {

                await updateClient(editingId, form);

                setMessage(
                    'Cliente actualizado correctamente'
                );

            } else {

                await createClient(form);

                setMessage(
                    'Cliente registrado correctamente'
                );
            }

            setForm(initialForm);

            setEditingId(null);

            setRevision(previous => previous + 1);

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);
        }
    }

    // Seleccionar cliente para edición

    function handleEdit(client) {

        setEditingId(client._id);

        setForm({
            name: client.name,
            email: client.email,
            phone: client.phone || '',
            address: client.address || ''
        });

        setMessage('');
        setError('');
    }

    // Cancelar edición

    function cancelEdit() {

        setEditingId(null);

        setForm(initialForm);
    }

    // Eliminar cliente

    async function handleDelete(id) {

        if (!isAdmin) return;

        const confirmed = window.confirm(
            '¿Deseas eliminar este cliente?'
        );

        if (!confirmed) return;

        try {

            setError('');
            setMessage('');

            await deleteClient(id);

            if (editingId === id) {
                cancelEdit();
            }

            setMessage(
                'Cliente eliminado correctamente'
            );

            setRevision(previous => previous + 1);

        } catch (error) {

            setError(error.message);
        }
    }

    return (

        <main className="clients-page">

            <div className="clients-header">

                <h1>Administración de clientes</h1>

                <span>
                    Total de clientes: {total}
                </span>

            </div>

            {error && (

                <div className="client-error" role="alert">
                    {error}
                </div>
            )}

            {message && (

                <div className="client-success" role="status">
                    {message}
                </div>
            )}

            <section className="client-panel">

                <h2>
                    {editingId
                        ? 'Editar cliente'
                        : 'Registrar cliente'}
                </h2>

                <form
                    className="client-form"
                    onSubmit={handleSubmit}
                >

                    <div className="form-group">

                        <label htmlFor="name">Nombre</label>

                        <input
                            id="name"
                            type="text"
                            name="name"
                            placeholder="Nombre completo"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="email">Correo electrónico</label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="correo@example.com"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="phone">Teléfono</label>

                        <input
                            id="phone"
                            type="tel"
                            name="phone"
                            placeholder="Número telefónico"
                            value={form.phone}
                            onChange={handleChange}
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="address">Dirección</label>

                        <input
                            id="address"
                            type="text"
                            name="address"
                            placeholder="Dirección del cliente"
                            value={form.address}
                            onChange={handleChange}
                        />

                    </div>

                    <div className="form-buttons">

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={saving}
                        >

                            {saving
                                ? 'Guardando...'
                                : editingId
                                    ? 'Actualizar cliente'
                                    : 'Registrar cliente'}

                        </button>

                        {editingId && (

                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={cancelEdit}
                                disabled={saving}
                            >
                                Cancelar
                            </button>
                        )}

                    </div>

                </form>

            </section>

            <section className="client-panel">

                <h2>Clientes registrados</h2>

                <input
                    className="client-search"
                    type="search"
                    aria-label="Buscar clientes"
                    placeholder="Buscar por nombre, correo o teléfono..."
                    value={search}
                    onChange={event => {

                        setSearch(event.target.value);

                        setPage(1);
                    }}
                />

                {loading ? (

                    <div className="empty-state">
                        Cargando clientes...
                    </div>

                ) : clients.length === 0 ? (

                    <div className="empty-state">
                        {error
                            ? 'No se pudo completar la consulta'
                            : 'No se encontraron clientes'}
                    </div>

                ) : (

                    <div className="table-container">

                        <table className="client-table">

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

                                            <div className="client-actions">

                                                <button
                                                    className="btn-edit"
                                                    onClick={() =>
                                                        handleEdit(client)
                                                    }
                                                >
                                                    Editar
                                                </button>

                                                {isAdmin && (

                                                    <button
                                                        className="btn-delete"
                                                        onClick={() =>
                                                            handleDelete(client._id)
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

                <div className="client-pagination">

                    <button
                        className="btn-secondary"
                        disabled={page <= 1 || loading}
                        onClick={() =>
                            setPage(previous => previous - 1)
                        }
                    >
                        Anterior
                    </button>

                    <span>
                        Página {page} de {totalPages}
                    </span>

                    <button
                        className="btn-secondary"
                        disabled={page >= totalPages || loading}
                        onClick={() =>
                            setPage(previous => previous + 1)
                        }
                    >
                        Siguiente
                    </button>

                </div>

            </section>

        </main>
    );
}