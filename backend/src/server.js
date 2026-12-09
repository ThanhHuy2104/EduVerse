import 'dotenv/config';
import app from './app.js';
import pool from './config/db.js';

const PORT = process.env.PORT || 3000;

const ensureLessonProgressTable = async () => {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS lesson_progress (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      course_id INT NOT NULL,
      lesson_id INT NOT NULL,
      is_completed TINYINT(1) NOT NULL DEFAULT 0,
      watched_seconds INT UNSIGNED NOT NULL DEFAULT 0,
      completed_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_user_lesson (user_id, lesson_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    )
  `);

  // Older databases may already have lesson_progress without watch tracking.
  const [watchColumns] = await pool.execute(
    "SHOW COLUMNS FROM lesson_progress LIKE 'watched_seconds'",
  );
  if (watchColumns.length === 0) {
    await pool.execute(
      'ALTER TABLE lesson_progress ADD COLUMN watched_seconds INT UNSIGNED NOT NULL DEFAULT 0',
    );
  }
};

try {
  await ensureLessonProgressTable();
} catch (error) {
  console.error('Could not prepare lesson progress storage:', error.message);
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
