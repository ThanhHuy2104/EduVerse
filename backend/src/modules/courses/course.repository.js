import pool from "../../config/db.js";

export const getCourseAccess = async (courseId, userId) => {
  const [[row]] = await pool.execute(
    `SELECT c.author_id = ? AS isAuthor, e.id IS NOT NULL AS purchased,
            r.id IS NOT NULL AS reviewed
     FROM courses c
     LEFT JOIN enrollments e ON e.course_id = c.id AND e.user_id = ?
     LEFT JOIN reviews r ON r.course_id = c.id AND r.user_id = ?
     WHERE c.id = ? AND c.status = 'APPROVED'`,
    [userId, userId, userId, courseId]
  );
  if (!row) return null;
  return { isAuthor: Boolean(row.isAuthor), purchased: Boolean(row.purchased), reviewed: Boolean(row.reviewed) };
};

export const getAdminCourses = async () => {
  const [courses] = await pool.execute(
    `SELECT c.id, c.title, c.thumbnail_url, c.price, c.status,
            cat.name AS category, u.full_name AS instructor,
            (SELECT COUNT(*) FROM sections s JOIN lessons l ON l.section_id = s.id
             WHERE s.course_id = c.id) AS totalLessons
     FROM courses c
     JOIN categories cat ON cat.id = c.category_id
     JOIN users u ON u.id = c.author_id
     ORDER BY c.created_at DESC, c.id DESC`
  );
  return courses;
};

export const deleteCourse = async (courseId) => {
  await pool.execute('DELETE FROM enrollments WHERE course_id = ?', [courseId]);
  const [result] = await pool.execute('DELETE FROM courses WHERE id = ?', [courseId]);
  return result;
};

export const getAuthoredCourses = async (authorId) => {
  const [courses] = await pool.execute(
    `SELECT c.id, c.title, c.thumbnail_url, c.price, c.status, cat.name AS category,
            (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS students,
            (SELECT COUNT(*) FROM sections s JOIN lessons l ON l.section_id = s.id
             WHERE s.course_id = c.id) AS totalLessons
     FROM courses c
     JOIN categories cat ON cat.id = c.category_id
     WHERE c.author_id = ?
     ORDER BY c.created_at DESC, c.id DESC`,
    [authorId],
  );
  return courses;
};

// Lấy danh sách khóa học đã duyệt.
export const getCourses = async (keyword = '') => {
  const searchCondition = keyword
    ? 'AND (LOCATE(?, c.title) > 0 OR LOCATE(?, u.full_name) > 0 OR LOCATE(?, cat.name) > 0)'
    : '';
  const [courses] = await pool.execute(
    `SELECT c.*, cat.name AS category, u.full_name AS instructor,
            COALESCE(r.rating, 0) AS rating, COALESCE(r.reviewCount, 0) AS reviewCount,
            (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS students
     FROM courses c
     JOIN categories cat ON cat.id = c.category_id
     JOIN users u ON u.id = c.author_id
     LEFT JOIN (
       SELECT course_id, ROUND(AVG(rating), 1) AS rating, COUNT(*) AS reviewCount
       FROM reviews GROUP BY course_id
     ) r ON r.course_id = c.id
     WHERE c.status = 'APPROVED' ${searchCondition}
     ORDER BY c.id`,
    keyword ? [keyword, keyword, keyword] : [],
  );
  return courses;
};

// Lấy chi tiết khóa học cùng chương và bài học.
export const getCourseById = async (courseId, { approvedOnly = true } = {}) => {
  const [courses] = await pool.query(
    `SELECT c.*, cat.name AS category, u.full_name AS instructor
     FROM courses c
     JOIN categories cat ON cat.id = c.category_id
     JOIN users u ON u.id = c.author_id
     WHERE c.id = ? ${approvedOnly ? "AND c.status = 'APPROVED'" : ""}`,
    [courseId]);
  const course = courses[0];
  if (!course) return null;
  
  return course;
};

// Tạo khóa học mới với trạng thái PENDING.
export const getCategories = async () => {
  const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name');
  return rows;
};

export const createCourse = async (courseData) => {
  const [result] = await pool.query("INSERT INTO courses SET ?", [courseData]);
  return result;
};

// Cập nhật thông tin khóa học.
export const updateCourse = async (courseId, courseData) => {
  const [result] = await pool.query('UPDATE courses SET ? WHERE id = ?', [courseData, courseId]);
  return result;
};


// Duyệt khóa học sang trạng thái APPROVED.
export const approveCourse = async (courseId) => {
  const [result] = await pool.query(
    'UPDATE courses SET status = "APPROVED" WHERE id = ?',
    [courseId],
  );
  return result;
};

