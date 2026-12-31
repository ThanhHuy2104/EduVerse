import bcrypt from 'bcrypt';
import * as userRepository from './user.repository.js'
import { AppError } from '../../utils/appError.util.js';
export const me = async (userId) => {
    const user = await userRepository.findProfileById(userId)
    if(!user) {
        throw new AppError('Tài khoản không tồn tại', 401)
    }
    return user;
};

export const updateMe = async (userId, profile) => {
    await userRepository.updateProfile(userId, profile);
    return me(userId);
};

export const updatePassword = async (userId, currentPassword, newPassword) => {
    const storedPassword = await userRepository.findPasswordById(userId);
    if (!storedPassword) {
        throw new AppError('Tài khoản không tồn tại', 401);
    }
    const isMatch = await bcrypt.compare(currentPassword, storedPassword);
    if (!isMatch) {
        throw new AppError('Mật khẩu hiện tại không đúng', 400);
    }

    if(currentPassword === newPassword) {
        throw new AppError('Mật khẩu mới không được trùng với mật khẩu hiện tại', 400);
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await userRepository.updatePassword(userId, hashedPassword);
    return me(userId);
}

export const getPublicProfile = async (userId) => {
    const [profile, courses] = await Promise.all([
        userRepository.findPublicProfileById(userId),
        userRepository.findApprovedCoursesByAuthor(userId),
    ]);

    if (!profile) {
        throw new AppError('Không tìm thấy người dùng.', 404);
    }

    const totalStudents = courses.reduce((sum, c) => sum + Number(c.students || 0), 0);
    const ratedCourses = courses.filter((c) => Number(c.reviewCount) > 0);
    const averageRating = ratedCourses.length
        ? Number((ratedCourses.reduce((sum, c) => sum + Number(c.rating), 0) / ratedCourses.length).toFixed(1))
        : 0;

    return {
        profile,
        courses,
        stats: {
            courseCount: courses.length,
            totalStudents,
            averageRating,
        },
    };
};
