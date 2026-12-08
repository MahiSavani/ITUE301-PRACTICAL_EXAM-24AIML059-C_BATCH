import api from './api'

export async function registerCustomer(details) {
  const response = await api.post('/auth/register', details)
  return response.data
}

export async function loginCustomer(credentials) {
  const response = await api.post('/auth/login', credentials)
  return response.data
}
