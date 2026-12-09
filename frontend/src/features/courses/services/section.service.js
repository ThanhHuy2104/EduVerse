import api from '../../../services/api.js'

export const getSectionsByCourse = async (courseId) => {
  const response = await api.get(`/sections/course/${courseId}`)
  return response.data.data
}

export const createSection = (courseId, title) =>
  api.post(`/sections/course/${courseId}`, { title })

export const updateSection = (sectionId, title) =>
  api.patch(`/sections/${sectionId}`, { title })
