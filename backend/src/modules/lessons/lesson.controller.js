import * as lessonService from './lesson.service.js';
import { AppError } from '../../utils/appError.util.js';

const parseId = (value) => {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new AppError('ID bài học không hợp lệ.', 400);
  return id;
};

export const createLesson = async (req, res, next) => {
  try {
    const result = await lessonService.createLesson(parseId(req.params.sectionId), req.body);
    res.status(201).json({ status: 'success', data: result });
  } catch (error) { next(error); }
};

export const updateLesson = async (req, res, next) => {
  try {
    const result = await lessonService.updateLesson(parseId(req.params.lessonId), req.body.title);
    res.json({ status: 'success', data: result });
  } catch (error) { next(error); }
};

export const getLessonVideo = async (req, res, next) => {
  try {
    const video = await lessonService.getLessonVideo(req.userId, parseId(req.params.lessonId));
    res.json({ status: 'success', data: { video_url: video.video_url, course_id: video.course_id } });
  } catch (error) { next(error); }
};

export const completeLesson = async (req, res, next) => {
  try {
    const lessonId = parseId(req.params.lessonId);
    const courseId = parseId(req.body.courseId);
    const data = await lessonService.completeLesson(req.userId, courseId, lessonId);
    res.json({ status: 'success', data });
  } catch (error) { next(error); }
};

export const saveWatchTime = async (req, res, next) => {
  try {
    const lessonId = parseId(req.params.lessonId);
    const courseId = parseId(req.body.courseId);
    const watchedSeconds = Number(req.body.watchedSeconds);
    if (!Number.isFinite(watchedSeconds) || watchedSeconds < 0) throw new AppError('Thời gian xem không hợp lệ.', 400);
    const data = await lessonService.saveWatchTime(req.userId, courseId, lessonId, Math.floor(watchedSeconds));
    res.json({ status: 'success', data });
  } catch (error) { next(error); }
};

export const getCourseProgress = async (req, res, next) => {
  try {
    const courseId = parseId(req.params.courseId);
    const data = await lessonService.getCourseProgress(req.userId, courseId);
    res.json({ status: 'success', data });
  } catch (error) { next(error); }
};
