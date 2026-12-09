import api from '../../../services/api.js';

export const getMyCourses = async () => {
  const response = await api.get('/enrollments/my-courses');
  return response.data.myCourses;
}

export const buyCourse = async (courseId) => {
  const response = await api.post(`/enrollments/${courseId}`);
  return response.data;
}