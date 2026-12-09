import pool from '../../config/db.js';

export const createLesson = async (sectionId, { title, video_url }) => {
  const [result] = await pool.execute(
    'INSERT INTO lessons (section_id, title, video_url) VALUES (?, ?, ?)',
    [sectionId, title, video_url],
  );
  return result;
};

export const updateLessonTitle = async (lessonId, title) => {
  const [result] = await pool.execute('UPDATE lessons SET title = ? WHERE id = ?', [title, lessonId]);
  return result;
};

export const getLessonVideo = async (userId, lessonId) => {
  const [rows] = await pool.execute(
    `SELECT l.video_url, s.course_id, e.id AS enrollment_id
     FROM lessons l JOIN sections s ON s.id = l.section_id
     JOIN courses c ON c.id = s.course_id
     LEFT JOIN enrollments e ON e.course_id = c.id AND e.user_id = ?
     WHERE l.id = ? AND c.status = 'APPROVED'`,
    [userId, lessonId],
  );
  return rows[0];
};

export const getLessonCourseId = async (lessonId) => {
  const [rows] = await pool.execute(
    'SELECT s.course_id FROM lessons l JOIN sections s ON s.id = l.section_id WHERE l.id = ?',
    [lessonId],
  );
  return rows[0]?.course_id;
};

export const completeLesson = async (userId, courseId, lessonId) => {
  const [result] = await pool.execute(
    `INSERT INTO lesson_progress (user_id, course_id, lesson_id, is_completed, completed_at)
     VALUES (?, ?, ?, 1, CURRENT_TIMESTAMP)
     ON DUPLICATE KEY UPDATE is_completed = 1, completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP)`,
    [userId, courseId, lessonId],
  );
  return result;
};

export const updateWatchedSeconds = async (userId, courseId, lessonId, watchedSeconds) => {
  const [result] = await pool.execute(
    `INSERT INTO lesson_progress (user_id, course_id, lesson_id, is_completed, watched_seconds, completed_at)
     VALUES (?, ?, ?, 0, ?, NULL)
     ON DUPLICATE KEY UPDATE watched_seconds = GREATEST(watched_seconds, VALUES(watched_seconds))`,
    [userId, courseId, lessonId, watchedSeconds],
  );
  return result;
};

export const getProgressByCourse = async (userId, courseId) => {
  const [rows] = await pool.execute(
    `SELECT lesson_id, is_completed, watched_seconds, completed_at
     FROM lesson_progress WHERE user_id = ? AND course_id = ?`,
    [userId, courseId],
  );
  return rows;
};

export const countLessonsByCourse = async (courseId) => {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM lessons l JOIN sections s ON s.id = l.section_id WHERE s.course_id = ?`,
    [courseId],
  );
  return Number(rows[0]?.total || 0);
};
