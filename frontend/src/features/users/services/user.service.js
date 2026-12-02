import api from '../../../services/api.js';

export async function getMyProfile(signal) {
  const response = await api.get('/user/me', { signal });
  return response.data.data;
}
