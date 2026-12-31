import pool from '../../config/db.js';
// Tìm người dùng theo email.
export const findUserByEmail = async (email) => {
    const [emailResult] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return emailResult[0];
};

// Tạo người dùng mới.
export const createUser = async ({ email, password, fullName }) => {
    const [result] = await pool.execute(
        'INSERT INTO users (email, password, full_name) VALUES (?, ?, ?)',
        [email, password, fullName]
    );
    return result.insertId;
};

// Lưu phiên đăng nhập và Refresh Token.
export const saveSession = async (userId, refreshToken) => {
    const [result] = await pool.execute(
        'INSERT INTO sessions (user_id, refresh_token, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
        [userId, refreshToken]
    );
    return result.insertId;
};

// Tìm phiên đăng nhập còn hạn theo Refresh Token.
export const findSessionByToken = async (refreshToken) => {
    const [session] = await pool.execute(
        'SELECT * FROM sessions WHERE refresh_token = ? AND expires_at > NOW()',
        [refreshToken]
    );
    return session[0];
};

// Xóa phiên đăng nhập theo Refresh Token.
export const deleteSession = async (refreshToken) => {
    const [result] = await pool.execute(
        'DELETE FROM sessions WHERE refresh_token = ?',
        [refreshToken]
    );
    return result.affectedRows > 0;
};

export const getCourseOwner = async (courseId) => {
    const [rows] = await pool.query(
        'SELECT author_id FROM courses WHERE id = ?',
        [courseId],
    );

    return rows[0];
};

export const getCourseOwnerBySectionId = async (sectionId) => {
    const [rows] = await pool.query(
        `SELECT c.author_id
         FROM sections AS s
         JOIN courses AS c ON c.id = s.course_id
         WHERE s.id = ?`,
        [sectionId],
    );

    return rows[0];
};

export const getCourseOwnerByLessonId = async (lessonId) => {
    const [rows] = await pool.query(
        `SELECT c.author_id FROM lessons l
         JOIN sections s ON s.id = l.section_id
         JOIN courses c ON c.id = s.course_id
         WHERE l.id = ?`,
        [lessonId],
    );
    return rows[0];
};

// Xóa OTP cũ theo email.
export const deleteResetOtpByEmail = async (email) => {
    await pool.execute('DELETE FROM password_resets WHERE email = ?', [email]);
};

// Lưu mã OTP mới (hết hạn sau 10 phút).
export const saveResetOtp = async (email, otpHash) => {
    await pool.execute(
        'INSERT INTO password_resets (email, otp_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))',
        [email, otpHash]
    );
};

// Tìm OTP còn hạn mới nhất theo email.
export const findValidResetOtpByEmail = async (email) => {
    const [rows] = await pool.execute(
        `SELECT * FROM password_resets
         WHERE email = ? AND expires_at > NOW()
         ORDER BY created_at DESC, id DESC
         LIMIT 1`,
        [email]
    );
    return rows[0];
};

// Cập nhật mật khẩu mới theo email.
export const updatePasswordByEmail = async (email, hashedPassword) => {
    await pool.execute('UPDATE users SET password = ? WHERE email = ?', [hashedPassword, email]);
};

