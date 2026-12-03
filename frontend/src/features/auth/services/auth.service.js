import api from '../../../services/api.js'

export const signup = async ({ fullName, email, password }) => {
  const response = await api.post('/auth/signup', { fullName, email, password })
  return response.data.data
}

export const signin = async ({email, password}) => {
  const response =  await api.post('/auth/signin', {email, password});
  return response.data.data
}

export const logout = async () => {
  const response = await api.post('/auth/logout')
  return response.data
}
