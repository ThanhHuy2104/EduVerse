import express from 'express';
import * as controller from './section.controller.js';
import { protectedAuth, courseOwnerOrAdmin } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { createSectionSchema, updateTitleSchema } from '../../validators/course.schema.js';

const router = express.Router();
router.get('/course/:courseId', controller.getSectionsByCourse);
router.post('/course/:courseId', protectedAuth, courseOwnerOrAdmin, validate(createSectionSchema), controller.createSection);
router.patch('/:sectionId', protectedAuth, courseOwnerOrAdmin, validate(updateTitleSchema), controller.updateSection);
export default router;
