import pool from "../../config/db.js";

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
export const getCourseById = async (courseId) => {
  const [courses] = await pool.query(
    `SELECT c.*, cat.name AS category, u.full_name AS instructor
     FROM courses c
     JOIN categories cat ON cat.id = c.category_id
     JOIN users u ON u.id = c.author_id
     WHERE c.id = ? AND c.status = 'APPROVED'`,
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
export const createCourse = async (courseData) => {
  const [result] = await pool.query("INSERT INTO courses SET ?", [courseData]);
  return result;
};

// Cập nhật thông tin khóa học.
export const updateCourse = async (courseId, courseData) => {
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
