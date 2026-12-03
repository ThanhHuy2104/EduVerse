import api from '../../../services/api.js';

export const getMyProfile = async (signal) => {
  const response = await api.get('/user/me', { signal });
  return response.data.data;
}
