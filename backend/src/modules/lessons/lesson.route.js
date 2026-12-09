import express from 'express';
import * as controller from './lesson.controller.js';
import { protectedAuth, courseOwnerOrAdmin } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { createLessonSchema, updateTitleSchema } from '../../validators/course.schema.js';

const router = express.Router();
router.post('/section/:sectionId', protectedAuth, courseOwnerOrAdmin, validate(createLessonSchema), controller.createLesson);
router.patch('/:lessonId', protectedAuth, courseOwnerOrAdmin, validate(updateTitleSchema), controller.updateLesson);
router.get('/:lessonId/video', protectedAuth, controller.getLessonVideo);
router.post('/:lessonId/complete', protectedAuth, controller.completeLesson);
router.patch('/:lessonId/progress', protectedAuth, controller.saveWatchTime);
router.get('/course/:courseId/progress', protectedAuth, controller.getCourseProgress);
export default router;
