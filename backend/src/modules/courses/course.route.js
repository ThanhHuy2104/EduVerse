import express from 'express';
import * as courseController from './course.controller.js';
import { protectedAuth } from '../../middlewares/auth.middleware.js';
import { adminRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { courseOwnerOrAdmin } from '../../middlewares/auth.middleware.js';
import { createCourseSchema, updateCourseSchema } from '../../validators/course.schema.js';

const router = express.Router();

// Lấy danh sách khóa học đã duyệt, hỗ trợ tìm kiếm và lọc danh mục. Quyền: công khai.
router.get('/', courseController.getCourses);
router.get('/categories', courseController.getCategories);
router.get('/mine', protectedAuth, courseController.getAuthoredCourses);
router.get('/admin', protectedAuth, adminRole, courseController.getAdminCourses);
router.get('/:courseId/edit', protectedAuth, courseOwnerOrAdmin, courseController.getEditableCourse);
router.get('/:courseId/access', protectedAuth, courseController.getCourseAccess);
router.delete('/:courseId', protectedAuth, adminRole, courseController.deleteCourse);
router.patch('/:courseId/reject', protectedAuth, adminRole, courseController.rejectCourse);

// Xem thông tin khóa học. Chương học được cung cấp bởi sections module.
router.get('/:courseId', courseController.getCourseById);

// Tạo khóa học mới với trạng thái mặc định PENDING. Quyền: người dùng / quản trị viên.
router.post('/', protectedAuth, validate(createCourseSchema), courseController.createCourse);

// Cập nhật thông tin khóa học. Quyền: chủ khóa học / quản trị viên.
router.patch('/:courseId', protectedAuth, courseOwnerOrAdmin, validate(updateCourseSchema), courseController.updateCourse);

// Duyệt khóa học lên sàn, chuyển trạng thái thành APPROVED. Quyền: quản trị viên.
router.patch('/:courseId/approve', protectedAuth, adminRole, courseController.approveCourse);

export default router;

