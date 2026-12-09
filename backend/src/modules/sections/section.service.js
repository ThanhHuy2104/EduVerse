import * as sectionRepository from './section.repository.js';
import { AppError } from '../../utils/appError.util.js';

export const getSectionsByCourse = (courseId) => sectionRepository.getSectionsByCourse(courseId);

export const createSection = async (courseId, title) => {
  try {
    return await sectionRepository.createSection(courseId, title);
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') throw new AppError('Không tìm thấy khóa học.', 404);
    throw error;
  }
};

export const updateSection = async (sectionId, title) => {
  const result = await sectionRepository.updateSectionTitle(sectionId, title);
  if (!result.affectedRows) throw new AppError('Không tìm thấy chương.', 404);
  return result;
};
