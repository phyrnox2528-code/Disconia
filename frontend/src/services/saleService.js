import { solicitar } from './api';

export function getSales() {

    return solicitar('/sales');
}

export function getSale(id) {

    return solicitar(`/sales/${id}`);
}

export function createSale(sale) {

    return solicitar('/sales', {
        method: 'POST',
        body: JSON.stringify(sale)
    });
}

export function updateSale(id, sale) {

    return solicitar(`/sales/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(sale)
    });
}

export function changeSaleStatus(id, status) {

    return solicitar(`/sales/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
    });
}

export function deleteSale(id) {

    return solicitar(`/sales/${id}`, {
        method: 'DELETE'
    });
}