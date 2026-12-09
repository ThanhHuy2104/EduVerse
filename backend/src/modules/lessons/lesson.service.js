import * as lessonRepository from './lesson.repository.js';
import { AppError } from '../../utils/appError.util.js';

export const createLesson = async (sectionId, data) => {
  try {
    return await lessonRepository.createLesson(sectionId, data);
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') throw new AppError('Không tìm thấy chương.', 404);
    throw error;
  }
};

export const updateLesson = async (lessonId, title) => {
  const result = await lessonRepository.updateLessonTitle(lessonId, title);
  if (!result.affectedRows) throw new AppError('Không tìm thấy bài học.', 404);
  return result;
};

export const getLessonVideo = async (userId, lessonId) => {
  const video = await lessonRepository.getLessonVideo(userId, lessonId);
  if (!video) throw new AppError('Không tìm thấy bài giảng.', 404);
  if (video.enrollment_id == null) throw new AppError('Bạn cần đăng ký khóa học để xem video.', 403);
  return video;
};

const assertLessonCourse = async (courseId, lessonId) => {
  const actualCourseId = await lessonRepository.getLessonCourseId(lessonId);
  if (!actualCourseId) throw new AppError('Không tìm thấy bài học.', 404);
  if (Number(actualCourseId) !== Number(courseId)) throw new AppError('Bài học không thuộc khóa học này.', 400);
};

export const completeLesson = async (userId, courseId, lessonId) => {
  await assertLessonCourse(courseId, lessonId);
  await lessonRepository.completeLesson(userId, courseId, lessonId);
  return getCourseProgress(userId, courseId);
};

export const saveWatchTime = async (userId, courseId, lessonId, watchedSeconds) => {
  await assertLessonCourse(courseId, lessonId);
  await lessonRepository.updateWatchedSeconds(userId, courseId, lessonId, watchedSeconds);
  return { lessonId, watchedSeconds };
};

export const getCourseProgress = async (userId, courseId) => {
  const [rows, totalLessons] = await Promise.all([
    lessonRepository.getProgressByCourse(userId, courseId),
    lessonRepository.countLessonsByCourse(courseId),
  ]);
  const completedLessonIds = rows.filter((row) => row.is_completed === 1 || row.is_completed === true).map((row) => row.lesson_id);
  const watchedMap = rows.reduce((map, row) => ({ ...map, [row.lesson_id]: row.watched_seconds }), {});
  const completedCount = completedLessonIds.length;
  return {
    completedLessonIds,
    watchedMap,
    completedCount,
    totalLessons,
    progressPercent: totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0,
  };
};
