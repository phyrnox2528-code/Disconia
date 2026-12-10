import { solicitar } from './api';

export function getUsers() {

    return solicitar('/users');
}

export function getUser(id) {

    return solicitar(`/users/${id}`);
}

export function createUser(user) {

    return solicitar('/users', {
        method: 'POST',
        body: JSON.stringify(user)
    });
}

export function updateUser(id, user) {

    return solicitar(`/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(user)
    });
}

export function deleteUser(id) {

    return solicitar(`/users/${id}`, {
        method: 'DELETE'
    });
}