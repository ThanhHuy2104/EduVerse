import * as sectionService from './section.service.js';
import { AppError } from '../../utils/appError.util.js';

const parseId = (value) => {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new AppError('ID chương trình không hợp lệ.', 400);
  return id;
};

export const getSectionsByCourse = async (req, res, next) => {
  try {
    res.json({ status: 'success', data: await sectionService.getSectionsByCourse(parseId(req.params.courseId)) });
  } catch (error) { next(error); }
};

export const createSection = async (req, res, next) => {
  try {
    const result = await sectionService.createSection(parseId(req.params.courseId), req.body.title);
    res.status(201).json({ status: 'success', data: result });
  } catch (error) { next(error); }
};

export const updateSection = async (req, res, next) => {
  try {
    const result = await sectionService.updateSection(parseId(req.params.sectionId), req.body.title);
    res.json({ status: 'success', data: result });
  } catch (error) { next(error); }
};
