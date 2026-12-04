import api from '../../../services/api.js'

export const getCourseAccess = async (id) => {
  const response = await api.get(`/courses/${id}/access`)
  return response.data.data
}

export const submitCourseReview = (id, review) => api.post(`/reviews/${id}`, review)

export const getCourseCategories = async (signal) => {
  const response = await api.get('/courses/categories', { signal })
  return response.data.data
}

export const createCourse = (course) => api.post('/courses', course)

export const getEditableCourse = async (id, signal) => {
  const response = await api.get(`/courses/${id}/edit`, { signal })
  return response.data.data
}

export const updateCourse = (id, changes) => api.patch(`/courses/${id}`, changes)

export const createSection = (courseId, title) =>
  api.post(`/courses/${courseId}/sections`, { title })

export const createLesson = (sectionId, title) =>
  api.post(`/courses/sections/${sectionId}/lessons`, {
    title,
    video_url: 'https://www.youtube.com/watch?v=ysjJlvQ3FFc&t=153s',
  })

export const getAdminCourses = async (signal) => {
  const response = await api.get('/courses/admin', { signal })
  return response.data.data
}

export const deleteCourse = (id) => api.delete(`/courses/${id}`)
export const approveCourse = (id) => api.patch(`/courses/${id}/approve`)
export const rejectCourse = (id) => api.patch(`/courses/${id}/reject`)

export const getAuthoredCourses = async (signal) => {
  const response = await api.get('/courses/mine', { signal })
  return response.data.data
}

export const getCourses = async () => {
  const response = await api.get('/courses')
  return response.data.data
}

export const getCourseById = async (courseId) => {
  const response = await api.get(`/courses/${courseId}`)
  return response.data.data
}

export const getLessonVideo = async (lessonId) => {
  const response = await api.get(`/courses/lessons/${lessonId}/video`)
  return response.data.data
}

