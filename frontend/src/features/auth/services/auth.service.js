import api from '../../../services/api.js'

export async function signup({ fullName, email, password }) {
  const response = await api.post('/auth/signup', { fullName, email, password })
  return response.data.data
}

export async function signin({email, password}) {
  const response =  await api.post('/auth/signin', {email, password});
  return response.data.data
}

export async function logout() {
  const response = await api.post('/auth/logout')
  return response.data
}
