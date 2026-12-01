import axios from 'axios'

const coursesApi = axios.create({ baseURL: '/api/courses' })

export async function getCourses() {
  const response = await coursesApi.get('/')
  return response.data.data
}

export async function getCourseById(courseId) {
  const response = await coursesApi.get(`/${encodeURIComponent(courseId)}`)
  return response.data.data
}

export async function getLessonVideo(lessonId) {
  const response = await coursesApi.get(`/lessons/${encodeURIComponent(lessonId)}/video`)
  return response.data.data
}

