import api from '../../../services/api.js'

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

