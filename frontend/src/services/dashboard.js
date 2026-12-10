import { solicitar } from './api';

export function getDashboard() {

    return solicitar('/dashboard');
}