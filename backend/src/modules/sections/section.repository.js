import pool from '../../config/db.js';

export const getSectionsByCourse = async (courseId) => {
  const [sections] = await pool.execute(
    'SELECT id, course_id, title, order_index FROM sections WHERE course_id = ? ORDER BY order_index, id',
    [courseId],
  );
  if (!sections.length) return sections;
  const ids = sections.map(({ id }) => id);
  const placeholders = ids.map(() => '?').join(',');
  const [lessons] = await pool.execute(
    `SELECT id, section_id, title, order_index FROM lessons WHERE section_id IN (${placeholders}) ORDER BY order_index, id`,
    ids,
  );
  return sections.map((section) => ({
    ...section,
    lessons: lessons.filter((lesson) => lesson.section_id === section.id),
  }));
};

export const createSection = async (courseId, title) => {
  const [result] = await pool.execute('INSERT INTO sections (course_id, title) VALUES (?, ?)', [courseId, title]);
  return result;
};

export const updateSectionTitle = async (sectionId, title) => {
  const [result] = await pool.execute('UPDATE sections SET title = ? WHERE id = ?', [title, sectionId]);
  return result;
};
