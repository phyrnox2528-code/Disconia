import { useEffect, useState } from 'react';

import {
    getUsers,
    createUser,
    updateUser,
    deleteUser
} from '../services/userServices';

import '../../styles/admin.css';

const initialForm = {
    name: '',
    email: '',
    password: '',
    role: 'seller'
};

export default function Users({ user }) {

    const [users, setUsers] = useState([]);

    const [form, setForm] = useState(initialForm);

    const [editingId, setEditingId] = useState(null);

    const [search, setSearch] = useState('');

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');

    const [message, setMessage] = useState('');

    const isAdmin = user?.role === 'admin';

    const currentId = user?.id || user?._id;

    async function loadUsers() {

        try {

            setLoading(true);

            const data = await getUsers();

            setUsers(data);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {

        if (isAdmin) {
            loadUsers();
        }

    }, [isAdmin]);

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function resetForm() {

        setForm(initialForm);

        setEditingId(null);
    }

    async function handleSubmit(event) {

        event.preventDefault();

        setError('');
        setMessage('');

        if (!form.name.trim() || !form.email.trim()) {

            setError('Completa los campos obligatorios');

            return;
        }

        if (
            (!editingId || form.password) &&
            form.password.length < 8
        ) {

            setError(
                'La contraseña debe contener al menos 8 caracteres'
            );

            return;
        }

        try {

            setSaving(true);

            const data = { ...form };

            if (editingId) {

                if (!data.password) {
                    delete data.password;
                }

                await updateUser(editingId, data);

                setMessage(
                    'Usuario actualizado correctamente'
                );

            } else {

                await createUser(data);

                setMessage(
                    'Usuario registrado correctamente'
                );
            }

            resetForm();

            await loadUsers();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);
        }
    }

    function handleEdit(selectedUser) {

        setEditingId(selectedUser.id);

        setForm({

            name: selectedUser.name,

            email: selectedUser.email,

            password: '',

            role: selectedUser.role
        });

        setError('');
        setMessage('');
    }

    async function handleDelete(id) {

        if (saving || id === currentId) return;

        if (!window.confirm(
            '¿Deseas eliminar este usuario?'
        )) {
            return;
        }

        try {

            setSaving(true);

            setError('');
            setMessage('');

            await deleteUser(id);

            setMessage(
                'Usuario eliminado correctamente'
            );

            if (editingId === id) {
                resetForm();
            }

            await loadUsers();

        } catch (error) {

            setError(error.message);

        } finally {

            setSaving(false);
        }
    }

    const filteredUsers = users.filter(item => {

        const text = `
            ${item.name}
            ${item.email}
            ${item.role}
        `.toLowerCase();

        return text.includes(search.toLowerCase());
    });

    if (!isAdmin) {

        return (
            <main className="admin-page">

                <h1>Acceso restringido</h1>

                <p>
                    No tienes permisos para administrar usuarios.
                </p>

            </main>
        );
    }

    return (

        <main className="admin-page">

            <h1>Administración de usuarios</h1>

            {error && (
                <p className="admin-error" role="alert">
                    {error}
                </p>
            )}

            {message && (
                <p className="admin-success" role="status">
                    {message}
                </p>
            )}

            <section className="admin-panel">

                <h2>
                    {editingId
                        ? 'Editar usuario'
                        : 'Registrar usuario'}
                </h2>

                <form
                    className="admin-form"
                    onSubmit={handleSubmit}
                >

                    <div>

                        <label htmlFor="user-name">
                            Nombre
                        </label>

                        <input
                            id="user-name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    <div>

                        <label htmlFor="user-email">
                            Correo electrónico
                        </label>

                        <input
                            id="user-email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />

                    </div>

                    <div>

                        <label htmlFor="user-password">
                            Contraseña
                        </label>

                        <input
                            id="user-password"
                            type="password"
                            name="password"
                            autoComplete="new-password"
                            value={form.password}
                            onChange={handleChange}
                            minLength={8}
                            required={!editingId}
                            placeholder={
                                editingId
                                    ? 'Dejar vacío para conservar'
                                    : 'Mínimo 8 caracteres'
                            }
                        />

                    </div>

                    <div>

                        <label htmlFor="user-role">
                            Rol
                        </label>

                        <select
                            id="user-role"
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                            disabled={
                                Boolean(editingId) &&
                                editingId === currentId
                            }
                        >

                            <option value="seller">
                                Vendedor
                            </option>

                            <option value="admin">
                                Administrador
                            </option>

                        </select>

                    </div>

                    <div className="admin-actions">

                        <button
                            type="submit"
                            disabled={saving}
                        >

                            {saving
                                ? 'Guardando...'
                                : editingId
                                    ? 'Actualizar'
                                    : 'Registrar'}

                        </button>

                        {editingId && (

                            <button
                                type="button"
                                className="admin-secondary"
                                disabled={saving}
                                onClick={resetForm}
                            >
                                Cancelar
                            </button>

                        )}

                    </div>

                </form>

            </section>

            <section className="admin-panel">

                <h2>Usuarios registrados</h2>

                <input
                    type="search"
                    aria-label="Buscar usuarios"
                    placeholder="Buscar usuario..."
                    value={search}
                    onChange={event =>
                        setSearch(event.target.value)
                    }
                />

                {loading ? (

                    <p>Cargando usuarios...</p>

                ) : filteredUsers.length === 0 ? (

                    <p>
                        {error
                            ? 'No se pudo completar la consulta.'
                            : 'No se encontraron usuarios.'}
                    </p>

                ) : (

                    <div className="admin-table-container">

                        <table className="admin-table">

                            <thead>

                                <tr>
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Rol</th>
                                    <th>Acciones</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredUsers.map(item => (

                                    <tr key={item.id}>

                                        <td>{item.name}</td>

                                        <td>{item.email}</td>

                                        <td>

                                            <span className={
                                                `role-label ${item.role}`
                                            }>

                                                {item.role === 'admin'
                                                    ? 'Administrador'
                                                    : 'Vendedor'}

                                            </span>

                                        </td>

                                        <td>

                                            <div className="admin-actions">

                                                <button
                                                    disabled={saving}
                                                    onClick={() =>
                                                        handleEdit(item)
                                                    }
                                                >
                                                    Editar
                                                </button>

                                                {item.id !== currentId && (

                                                    <button
                                                        className="admin-danger"
                                                        disabled={saving}
                                                        onClick={() =>
                                                            handleDelete(
                                                                item.id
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

        </main>
    );
}