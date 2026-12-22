import bcrypt from 'bcrypt';
import pool from './src/config/db.js';

// Dữ liệu đã lọc từ file Thunderbit, mỗi khóa chỉ giữ lại một bản ghi.
const importedCourses = [
  ['HTML CSS Pro', 'https://files.f8.edu.vn/f8-prod/courses/15/62f13d2424a47.png', 1299000, 'Sơn Đặng', 'Dành cho bạn'],
  ['JavaScript Pro', 'https://files.f8.edu.vn/f8-prod/courses/19/66aa28194b52b.png', 1399000, 'Sơn Đặng', 'Dành cho bạn'],
  ['Ngôn ngữ Sass', 'https://files.f8.edu.vn/f8-prod/courses/27/64e184ee5d7a2.png', 299000, 'Sơn Đặng', 'Dành cho bạn'],
  ['Fullstack Web', 'https://files.f8.edu.vn/f8-prod/courses/31/67f4c93c28d4b.png', 0, 'Sơn Đặng', 'Dành cho bạn'],
  ['Vue & Nuxt', 'https://files.f8.edu.vn/f8-prod/courses/90/6a7597db76c50.png', 0, 'Hoàng An', 'Khóa học qua Zoom'],
  ['React Native', 'https://files.f8.edu.vn/f8-prod/courses/91/6a7597e78d583.png', 0, 'Hoàng An', 'Khóa học qua Zoom'],
  ['DevOps Cơ Bản', 'https://files.f8.edu.vn/f8-prod/courses/94/6a759815041e3.png', 0, 'Trần Xuân', 'Khóa học qua Zoom'],
  ['DevOps Nâng Cao', 'https://files.f8.edu.vn/f8-prod/courses/95/6a7598210ba51.png', 0, 'Trần Xuân', 'Khóa học qua Zoom'],
  ['NestJS framework', 'https://files.f8.edu.vn/f8-prod/courses/89/6a7597aedcc21.png', 0, 'Hoàng An', 'Khóa học qua Zoom'],
  ['Laravel framework', 'https://files.f8.edu.vn/f8-prod/courses/88/6a75972163ec6.png', 0, 'Hoàng An', 'Khóa học qua Zoom'],
  ['MySQL chuyên sâu', 'https://files.f8.edu.vn/f8-prod/courses/92/6a7597f3967d7.png', 0, 'Hoàng An', 'Khóa học qua Zoom'],
  ['PostgreSQL chuyên sâu', 'https://files.f8.edu.vn/f8-prod/courses/93/6a75980921c55.png', 0, 'Hoàng An', 'Khóa học qua Zoom'],
  ['TypeScript Pro', 'https://files.f8.edu.vn/f8-prod/courses/96/6a927f9d11076.png', 399000, 'Quốc Dũng', 'Khóa học Pro'],
  ['HTML CSS từ Zero đến Hero', 'https://files.f8.edu.vn/f8-prod/courses/2.png', 0, 'EduVerse', 'Khóa học Free'],
  ['Tailwind CSS', 'https://files.f8.edu.vn/f8-prod/courses/78/6a13907bcf8a1.png', 0, 'EduVerse', 'Khóa học Free'],
  ['Responsive Với Grid System', 'https://files.f8.edu.vn/f8-prod/courses/3.png', 0, 'EduVerse', 'Khóa học Free'],
  ['Lập Trình JavaScript Cơ Bản', 'https://files.f8.edu.vn/f8-prod/courses/1/6a6f0713abcb0.png', 0, 'EduVerse', 'Khóa học Free'],
  ['Lập Trình JavaScript Nâng Cao', 'https://files.f8.edu.vn/f8-prod/courses/12.png', 0, 'EduVerse', 'Khóa học Free'],
  ['Xây Dựng Website với ReactJS', 'https://files.f8.edu.vn/f8-prod/courses/13/13.png', 0, 'EduVerse', 'Khóa học Free'],
  ['Node & ExpressJS', 'https://files.f8.edu.vn/f8-prod/courses/6.png', 0, 'EduVerse', 'Khóa học Free'],
  ['Devops for Engineers', 'https://files.f8.edu.vn/f8-prod/courses/28/6a420c5dbbe67.png', 0, 'EduVerse', 'Khóa học Free'],
  ['Lập trình C++ cơ bản, nâng cao', 'https://files.f8.edu.vn/f8-prod/courses/21/63e1bcbaed1dd.png', 0, 'EduVerse', 'Khóa học khác'],
  ['Làm việc với Terminal & Ubuntu', 'https://files.f8.edu.vn/f8-prod/courses/14/624faac11d109.png', 0, 'EduVerse', 'Khóa học khác'],
  ['Kiến Thức Nhập Môn IT', 'https://files.f8.edu.vn/f8-prod/courses/7.png', 0, 'EduVerse', 'Khóa học khác'],
  ['App "Đừng Chạm Tay Lên Mặt"', 'https://files.f8.edu.vn/f8-prod/courses/4/61a9e9e701506.png', 0, 'EduVerse', 'Khóa học khác'],
];

const videoUrl = 'https://www.youtube.com/watch?v=ysjJlvQ3FFc&t=153s';
const chaptersByCategory = {
  Frontend: ['Nền tảng và công cụ', 'Xây dựng giao diện', 'Tương tác và trạng thái', 'Thực hành dự án', 'Hoàn thiện và triển khai'],
  Backend: ['Kiến trúc ứng dụng', 'Thiết kế API', 'Cơ sở dữ liệu', 'Xác thực và bảo mật', 'Kiểm thử và triển khai'],
  Database: ['Mô hình dữ liệu', 'Truy vấn cơ bản', 'Kết hợp và tổng hợp dữ liệu', 'Tối ưu truy vấn', 'Sao lưu và vận hành'],
  DevOps: ['Môi trường phát triển', 'Đóng gói ứng dụng', 'Tự động hóa triển khai', 'Giám sát hệ thống', 'Vận hành và xử lý sự cố'],
  Mobile: ['Khởi tạo ứng dụng', 'Bố cục màn hình', 'Điều hướng và trạng thái', 'Tích hợp tính năng', 'Kiểm thử và phát hành'],
  Programming: ['Cú pháp và kiểu dữ liệu', 'Điều kiện và vòng lặp', 'Hàm và cấu trúc dữ liệu', 'Thực hành bài toán', 'Hoàn thiện chương trình'],
  IT: ['Tổng quan và công cụ', 'Môi trường làm việc', 'Kiến thức nền tảng', 'Thực hành theo dự án', 'Ôn tập và định hướng'],
};

const sourceRatings = new Map([
  ['HTML CSS Pro', 4.9],
  ['JavaScript Pro', 4.8],
  ['Ngôn ngữ Sass', 4.5],
  ['Fullstack Web', 4.6],
  ['HTML CSS từ Zero đến Hero', 4.9],
  ['Responsive Với Grid System', 4.9],
  ['Lập Trình JavaScript Cơ Bản', 4.9],
  ['Lập Trình JavaScript Nâng Cao', 4.9],
  ['Xây Dựng Website với ReactJS', 4.8],
  ['Node & ExpressJS', 4.6],
  ['Devops for Engineers', 4.9],
  ['Lập trình C++ cơ bản, nâng cao', 4.6],
  ['Làm việc với Terminal & Ubuntu', 4.9],
  ['Kiến Thức Nhập Môn IT', 4.9],
  ['App "Đừng Chạm Tay Lên Mặt"', 4.8],
]);

function getCategory(title) {
  const name = title.toLowerCase();
  if (name.includes('mysql') || name.includes('postgresql')) return 'Database';
  if (name.includes('devops')) return 'DevOps';
  if (name.includes('react native') || name.startsWith('app ')) return 'Mobile';
  if (name.includes('c++')) return 'Programming';
  if (name.includes('terminal') || name.includes('ubuntu') || name.includes('nhập môn it')) return 'IT';
  if (name.includes('node') || name.includes('express') || name.includes('nestjs') || name.includes('laravel') || name.includes('fullstack')) return 'Backend';
  return 'Frontend';
}

async function seedCourseContent(connection, courseId, title, category) {
  const chapters = chaptersByCategory[category];
  for (const [chapterIndex, chapterTitle] of chapters.entries()) {
    const order = chapterIndex + 1;
    const [[existingSection]] = await connection.execute(
      'SELECT id FROM sections WHERE course_id = ? AND order_index = ? LIMIT 1',
      [courseId, order],
    );
    let sectionId = existingSection?.id;
    if (sectionId) {
      await connection.execute(
        'UPDATE sections SET title = ? WHERE id = ?',
        [chapterTitle, sectionId],
      );
    } else {
      const [sectionResult] = await connection.execute(
        'INSERT INTO sections (course_id, title, order_index) VALUES (?, ?, ?)',
        [courseId, chapterTitle, order],
      );
      sectionId = sectionResult.insertId;
    }

    const lessonTitles = [
      `Làm quen với ${chapterTitle.toLowerCase()}`,
      `Thực hành ${chapterTitle.toLowerCase()} trong khóa ${title}`,
      `Hoàn thiện nội dung ${chapterTitle.toLowerCase()}`,
    ];
    for (const [lessonIndex, lessonTitle] of lessonTitles.entries()) {
      const lessonOrder = lessonIndex + 1;
      const [[existingLesson]] = await connection.execute(
        'SELECT id FROM lessons WHERE section_id = ? AND order_index = ? LIMIT 1',
        [sectionId, lessonOrder],
      );
      if (existingLesson) {
        await connection.execute(
          'UPDATE lessons SET title = ?, video_url = ? WHERE id = ?',
          [lessonTitle, videoUrl, existingLesson.id],
        );
      } else {
        await connection.execute(
          'INSERT INTO lessons (section_id, title, video_url, order_index) VALUES (?, ?, ?, ?)',
          [sectionId, lessonTitle, videoUrl, lessonOrder],
        );
      }
    }
  }

  await connection.execute(
    'DELETE FROM sections WHERE course_id = ? AND order_index > ?',
    [courseId, chapters.length],
  );
}

async function seedCourseRatings(connection, courseId, authorId, rating, reviewerIds) {
  if (!rating) return;

  const reviewers = reviewerIds.filter((reviewerId) => reviewerId !== authorId);
  const fiveStarCount = Math.round((rating - 4) * reviewers.length);
  for (const [index, reviewerId] of reviewers.entries()) {
    const stars = index < fiveStarCount ? 5 : 4;
    await connection.execute(
      `INSERT INTO reviews (user_id, course_id, rating, comment)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)`,
      [reviewerId, courseId, stars, 'Đánh giá mẫu được tạo từ điểm tổng hợp trong dữ liệu khóa học.'],
    );
  }
}

const seedAccounts = [
  ['admin@eduverse.vn', 'Quản Trị Viên EduVerse', 'ADMIN'],
  ['user1@eduverse.vn', 'Nguyễn Minh Tuấn', 'USER'],
  ['user2@eduverse.vn', 'Trần Thị Mai Anh', 'USER'],
  ['user3@eduverse.vn', 'Lê Hoàng Nam', 'USER'],
];

async function clearDatabaseData(connection) {
  await connection.query('SET FOREIGN_KEY_CHECKS = 0');
  try {
    for (const table of [
      'lesson_progress',
      'reviews',
      'cart_items',
      'enrollments',
      'lessons',
      'sections',
      'courses',
      'sessions',
      'categories',
      'users',
    ]) {
      await connection.query(`TRUNCATE TABLE \`${table}\``);
    }
  } finally {
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');
  }
}

function makeEmail(name) {
  const slugs = {
    'Sơn Đặng': 'son-dang',
    'Hoàng An': 'hoang-an',
    'Trần Xuân': 'tran-xuan',
    'Quốc Dũng': 'quoc-dung',
    EduVerse: 'eduverse',
  };
  return `seed-${slugs[name]}@eduverse.vn`;
}

async function getInstructorId(connection, name, passwordHash) {
  const email = makeEmail(name);
  const [[existingUser]] = await connection.execute(
    'SELECT id FROM users WHERE email = ?',
    [email],
  );
  if (existingUser) return existingUser.id;

  const [result] = await connection.execute(
    'INSERT INTO users (email, password, full_name, role) VALUES (?, ?, ?, ?)',
    [email, passwordHash, name, 'USER'],
  );
  return result.insertId;
}

async function seedImportedCourses() {
  const connection = await pool.getConnection();
  const passwordHash = await bcrypt.hash('123456', 10);

  try {
    if (process.argv.includes('--reset')) {
      await clearDatabaseData(connection);
    }

    await connection.beginTransaction();
    for (const [email, fullName, role] of seedAccounts) {
      await connection.execute(
        `INSERT INTO users (email, full_name, role, password)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), role = VALUES(role)`,
        [email, fullName, role, passwordHash],
      );
    }

    const categoryNames = new Set(importedCourses.map(([title]) => getCategory(title)));
    for (const name of categoryNames) {
      await connection.execute(
        'INSERT INTO categories (name) VALUES (?) ON DUPLICATE KEY UPDATE name = VALUES(name)',
        [name],
      );
    }

    const categoryIds = new Map();
    for (const [title] of importedCourses) {
      const categoryName = getCategory(title);
      if (categoryIds.has(categoryName)) continue;
      const [[category]] = await connection.execute(
        'SELECT id FROM categories WHERE name = ?',
        [categoryName],
      );
      categoryIds.set(categoryName, category.id);
    }

    const instructorIds = new Map();
    for (const [, , , instructorName] of importedCourses) {
      if (instructorIds.has(instructorName)) continue;
      instructorIds.set(
        instructorName,
        await getInstructorId(connection, instructorName, passwordHash),
      );
    }

    const reviewerIds = [...instructorIds.values()];
    const sampleUserIds = [];
    for (const [email, , role] of seedAccounts) {
      const [[account]] = await connection.execute(
        'SELECT id FROM users WHERE email = ?',
        [email],
      );
      reviewerIds.push(account.id);
      if (role === 'USER') sampleUserIds.push(account.id);
    }

    for (const [title, image, price, instructor] of importedCourses) {
      const category = getCategory(title);
      const authorId = instructorIds.get(instructor);
      const categoryId = categoryIds.get(category);
      const [[existingCourse]] = await connection.execute(
        'SELECT id FROM courses WHERE title = ? AND author_id = ? LIMIT 1',
        [title, authorId],
      );

      let courseId = existingCourse?.id;
      if (courseId) {
        await connection.execute(
          `UPDATE courses
           SET thumbnail_url = ?, price = ?, category_id = ?, status = 'APPROVED'
           WHERE id = ?`,
          [image, price, categoryId, courseId],
        );
      } else {
        const [courseResult] = await connection.execute(
          `INSERT INTO courses
           (title, description, price, thumbnail_url, status, author_id, category_id)
           VALUES (?, NULL, ?, ?, 'APPROVED', ?, ?)`,
          [title, price, image, authorId, categoryId],
        );
        courseId = courseResult.insertId;
      }

      await seedCourseContent(connection, courseId, title, category);
      for (const userId of sampleUserIds) {
        await connection.execute(
          'INSERT INTO enrollments (user_id, course_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE course_id = VALUES(course_id)',
          [userId, courseId],
        );
      }
      const rating = sourceRatings.get(title);
      await seedCourseRatings(connection, courseId, authorId, rating, reviewerIds);
    }

    await connection.commit();
    console.log(`Seeded ${importedCourses.length} imported courses.`);
  } catch (error) {
    await connection.rollback();
    console.error('Could not seed imported courses:', error.message);
    process.exitCode = 1;
  } finally {
    connection.release();
    await pool.end();
  }
}

seedImportedCourses();
