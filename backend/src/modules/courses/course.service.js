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
export const getCourses = async (keyword = '', categoryId, minRating, priceRange, sortBy, page = 1) => {
    if (typeof keyword !== 'string') throw new AppError('Vui lòng gửi một từ khóa tìm kiếm.', 400);
    let parsedCategoryId;
    if (categoryId !== undefined && categoryId !== '') {
        parsedCategoryId = Number(categoryId);
        if (!Number.isSafeInteger(parsedCategoryId) || parsedCategoryId < 1) {
            throw new AppError('Danh mục không hợp lệ.', 400);
        }
    }
    let parsedMinRating;
    if (minRating !== undefined && minRating !== '') {
        parsedMinRating = Number(minRating);
        if (!Number.isFinite(parsedMinRating) || parsedMinRating < 0 || parsedMinRating > 5) {
            throw new AppError('Mức đánh giá phải nằm trong khoảng 0 đến 5 sao.', 400);
        }
    }
    const allowedPriceRanges = ['', 'under_200000', '200000_500000', '500000_1000000', 'over_1000000'];
    if (priceRange !== undefined && !allowedPriceRanges.includes(priceRange)) {
        throw new AppError('Mức giá không hợp lệ.', 400);
    }
    const allowedSortOptions = ['', 'popular', 'rating_desc', 'price_asc', 'price_desc'];
    if (sortBy !== undefined && !allowedSortOptions.includes(sortBy)) {
        throw new AppError('Kiểu sắp xếp không hợp lệ.', 400);
    }
    const parsedPage = page === undefined ? 1 : Number(page);
    if (!Number.isSafeInteger(parsedPage) || parsedPage < 1) {
        throw new AppError('Số trang không hợp lệ.', 400);
    }
    return courseRepository.getCourses(
        keyword.trim(), parsedCategoryId, parsedMinRating, priceRange, sortBy, parsedPage,
    );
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

