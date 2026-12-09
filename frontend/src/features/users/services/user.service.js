import api from '../../../services/api.js';

export const getMyProfile = async () => {
  const response = await api.get('/user/me');
  return response.data.data;
}

export const updateMyProfile = async (profileData) => {
  const response = await api.patch('/user/me', profileData);
  return response.data.data;
}
