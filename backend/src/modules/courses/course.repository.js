import pool from "../../config/db.js";
import { AppError } from "../../utils/appError.util.js";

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
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute('SELECT id FROM courses WHERE id = ? FOR UPDATE', [courseId]);
    await connection.execute('DELETE FROM enrollments WHERE course_id = ?', [courseId]);
    const [result] = await connection.execute('DELETE FROM courses WHERE id = ?', [courseId]);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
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
export const getCourses = async () => {
  const [courses] = await pool.query(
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
     WHERE c.status = 'APPROVED'
     ORDER BY c.id`,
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
  
  const [sections] = await pool.query(
    "SELECT * FROM sections WHERE course_id = ? ORDER BY order_index, id", 
    [courseId]
  );

  const [lessons] = await pool.query(
    `SELECT l.id, l.section_id, l.title, l.order_index
    FROM lessons AS l
    JOIN sections AS s ON s.id = l.section_id
    WHERE s.course_id = ?
    ORDER BY l.order_index, l.id`, 
    [courseId]
  );

  return {
    ...course, 
    sections: sections.map((section) => ({
      ...section,
      lessons: lessons.filter((lesson) => lesson.section_id === section.id)
  }))}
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
export const updateCourse = async (courseId, { sectionTitles, lessonTitles, ...courseData }) => {
  if (sectionTitles || lessonTitles) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [[course]] = await connection.execute('SELECT id FROM courses WHERE id = ? FOR UPDATE', [courseId]);
      if (!course) throw new AppError('Không tìm thấy khóa học.', 404);
      if (Object.keys(courseData).length) {
        await connection.query('UPDATE courses SET ? WHERE id = ?', [courseData, courseId]);
      }
      for (const section of sectionTitles || []) {
        const [result] = await connection.execute(
          'UPDATE sections SET title = ? WHERE id = ? AND course_id = ?', [section.title, section.id, courseId]
        );
        if (!result.affectedRows) throw new AppError('Không tìm thấy chương trong khóa học.', 404);
      }
      for (const lesson of lessonTitles || []) {
        const [result] = await connection.execute(
          `UPDATE lessons l JOIN sections s ON s.id = l.section_id SET l.title = ?
           WHERE l.id = ? AND s.course_id = ?`, [lesson.title, lesson.id, courseId]
        );
        if (!result.affectedRows) throw new AppError('Không tìm thấy bài học trong khóa học.', 404);
      }
      await connection.commit();
      return { affectedRows: 1 };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
  const [result] = await pool.query("UPDATE courses SET ? WHERE id = ?", [
    courseData,
    courseId,
  ]);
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

// Thêm chương mới vào khóa học.
export const createSection = async (courseId, sectionData) => {
  const [result] = await pool.query(
    "INSERT INTO sections (course_id, title) VALUES (?, ?)",
    [courseId, sectionData.title],
  );
  return result;
};

// Thêm bài giảng video vào chương.
export const createLesson = async (sectionId, lessonData) => {
  const [result] = await pool.query(
    "INSERT INTO lessons (section_id, title, video_url) VALUES (?, ?, ?)",
    [sectionId, lessonData.title, lessonData.video_url],
  );
  return result;
};

// Truy vấn video bài giảng thuộc khóa học công khai.
export const getLessonVideo = async (userId, lessonId) => {
  const [result] = await pool.query(
    `SELECT l.video_url, s.course_id, e.id AS enrollment_id
    FROM lessons AS l
    JOIN sections AS s ON s.id = l.section_id
    JOIN courses AS c ON c.id = s.course_id
    LEFT JOIN enrollments AS e ON e.course_id = c.id AND e.user_id = ?
    WHERE l.id = ? AND c.status = 'APPROVED'`,
    [userId, lessonId],
  );
  return result[0];
};
