import api from '../../../services/api.js'

export const getCourseAccess = async (id) => {
  const response = await api.get(`/courses/${id}/access`)
  return response.data.data
}

export const getCourseCategories = async () => {
  const response = await api.get('/courses/categories')
  return response.data.data
}

export const createCourse = (course) => api.post('/courses', course)

export const getEditableCourse = async (id) => {
  const response = await api.get(`/courses/${id}/edit`)
  return response.data.data
}

export const updateCourse = (id, changes) => api.patch(`/courses/${id}`, changes)

export const getAdminCourses = async () => {
  const response = await api.get('/courses/admin')
  return response.data.data
}

export const deleteCourse = (id) => api.delete(`/courses/${id}`)
export const approveCourse = (id) => api.patch(`/courses/${id}/approve`)
export const rejectCourse = (id) => api.patch(`/courses/${id}/reject`)

export const getAuthoredCourses = async () => {
  const response = await api.get('/courses/mine')
  return response.data.data
}

export const getCourses = async (keyword = '', categoryId = '', minRating = '', priceRange = '', sortBy = '', page = 1) => {
  const response = await api.get('/courses', {
    params: {
      q: keyword || undefined,
      categoryId: categoryId || undefined,
      minRating: minRating || undefined,
      priceRange: priceRange || undefined,
      sortBy: sortBy || undefined,
      page,
    },
  })
  return {
    courses: response.data.data,
    pagination: response.data.pagination,
  }
}

export const getCourseById = async (courseId) => {
  const response = await api.get(`/courses/${courseId}`)
  return response.data.data
}


