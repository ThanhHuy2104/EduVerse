import api from '../../../services/api.js'

export const createLesson = (sectionId, title) =>
  api.post(`/lessons/section/${sectionId}`, {
    title,
    video_url: 'https://www.youtube.com/watch?v=ysjJlvQ3FFc&t=153s',
  })

export const updateLesson = (lessonId, title) =>
  api.patch(`/lessons/${lessonId}`, { title })

export const getLessonVideo = async (lessonId) => {
  const response = await api.get(`/lessons/${lessonId}/video`)
  return response.data.data
}

export const getCourseProgress = async (courseId) => {
  const response = await api.get(`/lessons/course/${courseId}/progress`)
  return response.data.data
}

export const completeLesson = async (courseId, lessonId) => {
  const response = await api.post(`/lessons/${lessonId}/complete`, { courseId })
  return response.data.data
}
