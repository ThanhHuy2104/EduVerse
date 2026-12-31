import api from '../../../services/api.js';

export const getMyProfile = async () => {
  const response = await api.get('/user/me');
  return response.data.data;
}

export const updateMyProfile = async (profileData) => {
  const response = await api.patch('/user/me', profileData);
  return response.data.data;
}

export const getPublicProfile = async (userId) => {
  const response = await api.get(`/user/${userId}`);
  return response.data.data;
}

export const updateMyPassword = async ({ currentPassword, password, confirmPassword }) => {
  const response = await api.patch('/user/me/password', { currentPassword, password, confirmPassword });
  return response.data;
}
