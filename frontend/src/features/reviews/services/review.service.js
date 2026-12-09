import api from '../../../services/api.js'

export const getCourseReviews = async (courseId) => {
  const response = await api.get(`/reviews/${courseId}`)
  return response.data.data
}

export const submitCourseReview = (id, review) => api.post(`/reviews/${id}`, review)
