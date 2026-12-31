import pool from "../../config/db.js";

export const findProfileById = async (userId) => {
    const [result] = await pool.execute(
        `SELECT u.id, u.email, u.full_name AS fullName, u.role, u.phone,
                u.nick_name AS nickName, u.created_at AS createdAt,
                (SELECT COUNT(*) FROM courses c WHERE c.author_id = u.id) AS courseCount,
                (SELECT COUNT(*) FROM courses c WHERE c.author_id = u.id AND c.status = 'APPROVED') AS publishedCount
         FROM users u WHERE u.id = ?`,
        [userId]
    )
    return result[0]
};

export const updateProfile = async (userId, {fullName, phone = '', nickName = ''}) => {
    await pool.execute(
        `UPDATE users
        SET full_name = COALESCE(?, full_name),
            phone = COALESCE(?, phone),
            nick_name = COALESCE(?, nick_name)
        WHERE id = ?`,
        [fullName ?? null, phone ?? null, nickName ?? null, userId]
    )
};

export const findPublicProfileById = async (userId) => {
    const [result] = await pool.execute(
        `SELECT u.id, u.full_name AS fullName, u.nick_name AS nickName,
                u.created_at AS createdAt
         FROM users u
         WHERE u.id = ?`,
        [userId]
    );
    return result[0];
};

export const findApprovedCoursesByAuthor = async (userId) => {
    const [courses] = await pool.execute(
        `SELECT c.*, cat.name AS category, u.full_name AS instructor,
                COALESCE(r.rating, 0) AS rating,
                COALESCE(r.reviewCount, 0) AS reviewCount,
                (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS students
         FROM courses c
         JOIN categories cat ON cat.id = c.category_id
         JOIN users u ON u.id = c.author_id
         LEFT JOIN (
           SELECT course_id, ROUND(AVG(rating), 1) AS rating, COUNT(*) AS reviewCount
           FROM reviews GROUP BY course_id
         ) r ON r.course_id = c.id
         WHERE c.author_id = ? AND c.status = 'APPROVED'
         ORDER BY c.created_at DESC, c.id DESC`,
        [userId]
    );
    return courses;
};

export const updatePassword = async (userId, newPassword) => {
    await pool.execute(
        `UPDATE users SET password = ? WHERE id = ?`,
        [newPassword, userId]
    );
}

export const findPasswordById = async (userId) => {
    const [result] = await pool.execute(
        `SELECT password FROM users WHERE id = ?`,
        [userId]
    );
    return result[0]?.password;
}