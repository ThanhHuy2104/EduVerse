import api from '../../../services/api.js'

export async function getCourses() {
  const response = await api.get('/courses')
  return response.data.data
}

export async function getCourseById(courseId) {
  const response = await api.get(`/courses/${courseId}`)
  return response.data.data
}

export async function getLessonVideo(lessonId) {
  const response = await api.get(`/courses/lessons/${lessonId}/video`)
  return response.data.data
}

