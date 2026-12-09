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
