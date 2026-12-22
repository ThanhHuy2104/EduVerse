import * as courseService from './course.service.js';
import { AppError } from '../../utils/appError.util.js';

function parseCourseId(value) {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1) throw new AppError('ID khĂ³a há»c khĂ´ng há»£p lá»‡.', 400);
    return id;
}

export const getAdminCourses = async (req, res, next) => {
    try {
        res.json({ status: 'success', data: await courseService.getAdminCourses() });
    } catch (error) {
        next(error);
    }
};

export const getEditableCourse = async (req, res, next) => {
    try {
        const course = await courseService.getEditableCourse(parseCourseId(req.params.courseId));
        res.json({ status: 'success', data: course });
    } catch (error) {
        next(error);
    }
};

export const getCourseAccess = async (req, res, next) => {
    try {
        const access = await courseService.getCourseAccess(parseCourseId(req.params.courseId), req.userId);
        res.json({ status: 'success', data: access });
    } catch (error) {
        next(error);
    }
};

export const getCategories = async (req, res, next) => {
    try {
        res.json({ status: 'success', data: await courseService.getCategories() });
    } catch (error) {
        next(error);
    }
};

export const deleteCourse = async (req, res, next) => {
    try {
        await courseService.deleteCourse(parseCourseId(req.params.courseId));
        res.sendStatus(204);
    } catch (error) {
        next(error);
    }
};

export const rejectCourse = async (req, res, next) => {
    try {
        await courseService.updateCourse(parseCourseId(req.params.courseId), { status: 'REJECTED' });
        res.sendStatus(204);
    } catch (error) {
        next(error);
    }
};

export const getAuthoredCourses = async (req, res, next) => {
    try {
        const courses = await courseService.getAuthoredCourses(req.userId);
        res.json({ status: 'success', data: courses });
    } catch (error) {
        next(error);
    }
};

// Láº¥y danh sĂ¡ch khĂ³a há»c Ä‘Ă£ duyá»‡t.
export const getCourses = async (req, res, next) => {
    try {
        const courses = await courseService.getCourses(
            req.query.q,
            req.query.categoryId,
            req.query.minRating,
            req.query.priceRange,
            req.query.sortBy,
            req.query.page,
        );
        res.json({ status: 'success', data: courses.courses, pagination: courses.pagination });
    } catch (error) {
        next(error);
    }
};

// Láº¥y chi tiáº¿t khĂ³a há»c cĂ¹ng chÆ°Æ¡ng vĂ  bĂ i há»c.
export const getCourseById = async (req, res, next) => {
    try {
        const courseId = Number(req.params.courseId);
        if (!Number.isSafeInteger(courseId) || courseId < 1) {
            return res
                .status(400)
                .json({ status: 'fail', message: 'ID khĂ³a há»c khĂ´ng há»£p lá»‡.' });
        }
        const courseData = await courseService.getCourseById(courseId);
        res.json({ status: 'success', data: courseData });
    } catch (error) {
        next(error);
    }
};

// Táº¡o khĂ³a há»c má»›i vá»›i tráº¡ng thĂ¡i PENDING.
export const createCourse = async (req, res, next) => {
    try {
        const course = await courseService.createCourse({...req.body, author_id: req.userId});
        res.status(201).json({ status: 'success', data: course });
    } catch (error) {
        next(error);
    }
};

// Cáº­p nháº­t thĂ´ng tin khĂ³a há»c.
export const updateCourse = async (req, res, next) => {
    try {
        const courseId = Number(req.params.courseId);
        if (!Number.isSafeInteger(courseId) || courseId < 1) {
            return res
                .status(400)
                .json({ status: 'fail', message: 'ID khĂ³a há»c khĂ´ng há»£p lá»‡.' });
        }
        const courseData = req.body;
        const course = await courseService.updateCourse(courseId, courseData);
        res.json({ status: 'success', data: course });
    } catch (error) {
        next(error);
    }
};

// Duyá»‡t khĂ³a há»c sang tráº¡ng thĂ¡i APPROVED.
export const approveCourse = async (req, res, next) => {
    try {
        const courseId = Number(req.params.courseId);
        if (!Number.isSafeInteger(courseId) || courseId < 1) {
            return res
                .status(400)
                .json({ status: 'fail', message: 'ID khĂ³a há»c khĂ´ng há»£p lá»‡.' });
        }
        const course = await courseService.approveCourse(courseId);
        res.json({ status: 'success', data: course });
    } catch (error) {
        next(error);
    }
};
