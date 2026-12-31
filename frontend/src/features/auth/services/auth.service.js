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

export const forgotPassword = async (email) => {
  const response = await api.post('/auth/forgot-password', { email })
  return response.data
}

export const resetPassword = async ({ email, otp, password, confirmPassword }) => {
  const response = await api.post('/auth/reset-password', { email, otp, password, confirmPassword })
  return response.data
}
