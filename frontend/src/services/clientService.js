import { solicitar } from './api';

export async function getClients(
    search = '',
    page = 1,
    limit = 10
) {
    const params = new URLSearchParams({
        search,
        page,
        limit
    });

    return solicitar(`/clients?${params}`);
}

export async function getClient(id) {

    return solicitar(`/clients/${id}`);
}

export async function createClient(client) {

    return solicitar('/clients', {
        method: 'POST',
        body: JSON.stringify(client)
    });
}

export async function updateClient(id, client) {

    return solicitar(`/clients/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(client)
    });
}

export async function deleteClient(id) {

    return solicitar(`/clients/${id}`, {
        method: 'DELETE'
    });
}