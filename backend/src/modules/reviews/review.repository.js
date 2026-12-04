import pool from '../../config/db.js'

export const getCourseReviews = async (courseId) => {
    const [result] = await pool.execute(
        `SELECT r.id, u.full_name AS fullName, r.rating, r.comment, r.created_at
        FROM reviews AS r
        JOIN users AS u ON r.user_id = u.id 
        WHERE r.course_id = ?
        ORDER BY r.created_at DESC, r.id DESC`,
        [courseId]
    )
    return result;
};

export const createReview = async (userId, courseId, {rating, comment}) => {
    const [result] = await pool.execute(
        `INSERT INTO reviews (user_id, course_id, rating, comment)
         SELECT e.user_id, c.id, ?, ?
         FROM enrollments e JOIN courses c ON c.id = e.course_id
         WHERE e.user_id = ? AND c.id = ? AND c.author_id <> e.user_id AND c.status = 'APPROVED'`,
        [rating, comment ?? null, userId, courseId]
    )
    return result.insertId;
};
