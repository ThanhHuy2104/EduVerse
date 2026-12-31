import * as cartRepository from './cart.repository.js'
import pool from '../../config/db.js'
import { AppError } from '../../utils/appError.util.js'

export const getCartItems = async (userId) => {
    return await cartRepository.getCartItems(userId);    
};

export const addCartItem = async (userId, courseId) => {
    try {
        return await cartRepository.addCartItem(userId, courseId);
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            throw new AppError('Khóa học đã có trong giỏ hàng.', 409);
        }
        throw error;
    }
};

export const removeCartItem = async (userId, courseId) => {
    const affectedRows = await cartRepository.removeCartItem(userId, courseId);
    if (affectedRows === 0) {
        throw new AppError('Khóa học không có trong giỏ hàng.', 404);
    }
    return affectedRows;
};

export const checkoutCart = async (userId, courseIds) => {
    const uniqueCourseIds = [...new Set(courseIds)];
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const cartItems = await cartRepository.getCartItems(userId, connection);
        if (cartItems.length === 0) {
            throw new AppError('Giỏ hàng trống.', 400);
        }

        const cartCourseIds = new Set(cartItems.map((item) => item.courseId));
        const hasInvalidCourse = uniqueCourseIds.some((id) => !cartCourseIds.has(id));
        if (hasInvalidCourse) {
            throw new AppError('Một số khóa học không có trong giỏ hàng.', 400);
        }

        const affectedRows = await cartRepository.checkoutCart(userId, uniqueCourseIds, connection);
        await cartRepository.removeCartItems(userId, uniqueCourseIds, connection);

        await connection.commit();
        return affectedRows;
    } catch (error) {
        await connection.rollback();
        if (error.code === 'ER_DUP_ENTRY') {
            throw new AppError('Bạn đã đăng ký ít nhất một khóa học được chọn.', 409);
        }
        throw error;
    } finally {
        connection.release();
    }
};


