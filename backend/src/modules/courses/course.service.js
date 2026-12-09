import * as courseRepository from './course.repository.js';
export const getAuthoredCourses = (authorId) => courseRepository.getAuthoredCourses(authorId);
import { getCourseReviews } from '../reviews/review.repository.js';
import { AppError } from '../../utils/appError.util.js';
export const getCourseAccess = async (courseId, userId) => {
    const access = await courseRepository.getCourseAccess(courseId, userId);
    if (!access) throw new AppError('Không tìm thấy khóa học.', 404);
    return access;
};
export const getAdminCourses = () => courseRepository.getAdminCourses();
export const getEditableCourse = async (courseId) => {
    const course = await courseRepository.getCourseById(courseId, { approvedOnly: false });
    if (!course) throw new AppError('Không tìm thấy khóa học.', 404);
    return course;
};
export const getCategories = () => courseRepository.getCategories();

export const deleteCourse = async (courseId) => {
    const result = await courseRepository.deleteCourse(courseId);
    if (!result.affectedRows) throw new AppError('Không tìm thấy khóa học.', 404);
};
// Lấy danh sách khóa học đã duyệt.
export const getCourses = async (keyword = '') => {
    if (typeof keyword !== 'string') throw new AppError('Vui lòng gửi một từ khóa tìm kiếm.', 400);
    return courseRepository.getCourses(keyword.trim());
};

// Lấy chi tiết khóa học cùng chương và bài học.
export const getCourseById = async (courseId) => {
    const course = await courseRepository.getCourseById(courseId);
    if (!course) {
        throw new AppError('Không tìm thấy khóa học.', 404);
    }
    const reviews = await getCourseReviews(courseId);
    return { ...course, reviews };
};

// Tạo khóa học mới với trạng thái PENDING.
export const createCourse = async (courseData) => {
    try {
        return await courseRepository.createCourse(courseData);
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            throw new AppError('Danh mục hoặc tác giả không tồn tại.', 400);
        }
        throw error;
    }
};

// Cập nhật thông tin khóa học.
export const updateCourse = async (courseId, courseData) => {
    let result;
    try {
        if (Object.keys(courseData).length) {
            result = await courseRepository.updateCourse(courseId, courseData);
            if (!result.affectedRows) throw new AppError('Không tìm thấy khóa học.', 404);
        }
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            throw new AppError('Danh mục hoặc tác giả không tồn tại.', 400);
        }
        throw error;
    }
    return result;
};

// Duyệt khóa học sang trạng thái APPROVED.
export const approveCourse = async (courseId) => {
    const result = await courseRepository.approveCourse(courseId);
    if (result.affectedRows === 0) {
        throw new AppError('Không tìm thấy khóa học.', 404);
    }
    return result;
};

