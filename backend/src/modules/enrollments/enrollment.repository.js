import pool from "../../config/db.js";

// Đăng ký / mua khóa học.
export const createEnrollment = async (userId, courseId) => {
  const [result] = await pool.execute(
    `INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)`,
    [userId, courseId],
  );

  return result.insertId;
};

// Lấy danh sách khóa học bản thân đã mua.
export const getMyCourses = async (userId) => {
  const [result] = await pool.execute(
    `SELECT c.id, c.title, c.thumbnail_url, u.full_name, cat.name AS category,
           (SELECT l.id
            FROM sections AS s
            JOIN lessons AS l ON l.section_id = s.id
            WHERE s.course_id = c.id
            ORDER BY s.order_index, s.id, l.order_index, l.id
            LIMIT 1) AS firstLessonId
    FROM courses AS c
    JOIN categories AS cat ON cat.id = c.category_id
    JOIN users AS u ON u.id = c.author_id
    JOIN enrollments AS e ON c.id = e.course_id
    WHERE e.user_id = ? `, [userId],
  );

  return result
};
