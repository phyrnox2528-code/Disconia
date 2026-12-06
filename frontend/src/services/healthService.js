import { solicitar } from './api'

// revisa si la API responde
export async function revisarApi() {
  return solicitar('/health')
}