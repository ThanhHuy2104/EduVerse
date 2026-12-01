import bcrypt from 'bcrypt';
import pool from './src/config/db.js';

const thumbnail = 'https://upload.wikimedia.org/wikipedia/commons/7/72/Information-technology.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original';
const video = 'https://www.youtube.com/watch?v=ysjJlvQ3FFc&t=153s';
const authors = [
  'Nguyễn Minh Tuấn', 'Trần Thị Mai Anh', 'Lê Hoàng Nam', 'Phạm Ngọc Linh',
  'Vũ Đức Huy', 'Đặng Thu Hà', 'Đỗ Quang Minh', 'Bùi Phương Thảo',
  'Hoàng Anh Khoa', 'Phan Khánh Vy',
];

// Số tài khoản user, danh mục, tên khóa, sản phẩm thực hành và các chương theo thứ tự.
const catalog = [
  [1, 'Backend', 'Node.js & Express.js REST API Thực Chiến', 'API quản lý khóa học',
    ['Router Express', 'Middleware xác thực', 'Truy vấn với mysql2', 'Kiểm tra đầu vào bằng Zod', 'Xử lý lỗi API']],
  [1, 'Frontend', 'ReactJS Toàn Tập Cho Người Mới Bắt Đầu', 'Danh mục khóa học React',
    ['Cấu trúc JSX', 'Props và component', 'State biểu mẫu', 'Điều hướng React Router', 'Gọi API với useEffect', 'Kiểm thử giao diện']],
  [1, 'Mobile', 'Xây Dựng Ứng Dụng Di Động Với React Native', 'Ứng dụng ghi chú đa nền tảng',
    ['Khởi tạo Expo', 'Bố cục Flexbox', 'Danh sách FlatList', 'Điều hướng màn hình', 'Biểu mẫu ghi chú', 'Lưu trữ AsyncStorage', 'Đóng gói bản thử nghiệm']],
  [2, 'Frontend', 'Nhập Môn Lập Trình Web Miễn Phí', 'Trang giới thiệu cá nhân',
    ['HTML ngữ nghĩa', 'Bố cục CSS', 'Thiết kế responsive', 'Sự kiện DOM', 'Xuất bản trang web']],
  [2, 'DevOps', 'Docker & Triển Khai Hệ Thống Thực Tế', 'Môi trường triển khai Node.js',
    ['Dockerfile nhiều giai đoạn', 'Mạng container', 'Volume MySQL', 'Docker Compose', 'Healthcheck', 'Nhật ký dịch vụ']],
  [2, 'Cơ sở dữ liệu', 'Thiết kế dữ liệu cho cửa hàng MySQL', 'Cơ sở dữ liệu bán hàng',
    ['Sơ đồ thực thể', 'Khóa chính và khóa ngoại', 'Chuẩn hóa đơn hàng', 'Truy vấn JOIN', 'Giao dịch thanh toán']],
  [3, 'Kiểm thử', 'Kiểm thử API với Postman', 'Bộ kiểm thử API đặt vé',
    ['Collection và môi trường', 'Biến đường dẫn', 'Xác thực yêu cầu', 'Assertion cho phản hồi', 'Chạy bộ dữ liệu']],
  [3, 'Backend', 'Xây dựng dịch vụ với Spring Boot', 'Dịch vụ đặt lịch Java',
    ['Controller Spring MVC', 'DTO đặt lịch', 'Repository JPA', 'Giao dịch đặt chỗ', 'Kiểm thử MockMvc', 'Đóng gói ứng dụng']],
  [3, 'Dữ liệu', 'Phân tích doanh thu với pandas', 'Báo cáo bán hàng theo tháng',
    ['Đọc tệp CSV', 'Làm sạch giá trị thiếu', 'Ghép bảng sản phẩm', 'Nhóm doanh thu', 'Vẽ biểu đồ xu hướng']],
  [4, 'Mobile', 'Flutter cho ứng dụng quản lý chi tiêu', 'Sổ thu chi Flutter',
    ['Cây widget', 'Biểu mẫu giao dịch', 'Danh sách khoản chi', 'Quản lý trạng thái', 'Thống kê theo tháng', 'Lưu dữ liệu SQLite']],
  [4, 'Cơ sở dữ liệu', 'Truy vấn báo cáo với PostgreSQL', 'Báo cáo vận hành kho',
    ['Lọc phiếu nhập', 'Tổng hợp tồn kho', 'CTE nhiều bước', 'Hàm cửa sổ', 'Phân tích EXPLAIN']],
  [4, 'Frontend', 'TypeScript cho giao diện web', 'Biểu mẫu đăng ký có kiểu dữ liệu',
    ['Kiểu dữ liệu biểu mẫu', 'Interface người dùng', 'Union trạng thái', 'Generic cho API', 'Thu hẹp kiểu', 'Xử lý lỗi biểu mẫu']],
  [5, 'DevOps', 'Tự động hóa CI với GitHub Actions', 'Pipeline kiểm thử ứng dụng',
    ['Workflow YAML', 'Cache phụ thuộc', 'Ma trận phiên bản', 'Artifact kết quả', 'Điều kiện phát hành']],
  [5, 'Dữ liệu', 'Trực quan hóa với Power BI', 'Dashboard hiệu quả bán hàng',
    ['Nhập dữ liệu Excel', 'Biến đổi Power Query', 'Quan hệ bảng', 'Measure DAX', 'Bộ lọc báo cáo', 'Công bố dashboard']],
  [5, 'Backend', 'FastAPI cho dịch vụ quản lý sách', 'API thư viện Python',
    ['Định tuyến FastAPI', 'Schema Pydantic', 'Phiên SQLAlchemy', 'Phân trang đầu sách', 'Kiểm thử TestClient']],
  [6, 'Kiểm thử', 'Kiểm thử giao diện với Playwright', 'Bộ kiểm thử luồng mua hàng',
    ['Thiết lập trình duyệt', 'Locator theo vai trò', 'Fixture giỏ hàng', 'Kiểm tra thanh toán', 'Phân tích trace', 'Báo cáo HTML']],
  [6, 'Frontend', 'Thiết kế giao diện với CSS Grid', 'Trang tạp chí responsive',
    ['Cột và hàng', 'Vùng bố cục', 'Lưới ảnh tự co giãn', 'Breakpoint di động', 'Kiểm tra tràn nội dung']],
  [6, 'Cơ sở dữ liệu', 'MongoDB cho danh mục sản phẩm', 'Kho sản phẩm dạng document',
    ['Mô hình document', 'Schema validation', 'Truy vấn thuộc tính', 'Aggregation pipeline', 'Chỉ mục tổng hợp', 'Phân trang kết quả']],
  [7, 'Mobile', 'Kotlin và Jetpack Compose cơ bản', 'Ứng dụng nhắc việc Android',
    ['Composable đầu tiên', 'Trạng thái màn hình', 'Danh sách LazyColumn', 'Điều hướng Compose', 'Lưu việc với Room']],
  [7, 'DevOps', 'Giám sát dịch vụ với Prometheus', 'Dashboard sức khỏe dịch vụ',
    ['Endpoint metrics', 'Cấu hình scrape', 'Truy vấn PromQL', 'Biểu đồ Grafana', 'Quy tắc cảnh báo', 'Theo dõi độ trễ', 'Kiểm tra cảnh báo']],
  [7, 'Dữ liệu', 'Xây dựng luồng ETL với Python', 'Luồng tổng hợp đơn hàng',
    ['Đọc nguồn JSON', 'Chuẩn hóa kiểu dữ liệu', 'Loại bản ghi trùng', 'Nạp vào kho dữ liệu', 'Kiểm tra chất lượng']],
  [8, 'Backend', 'NestJS cho hệ thống đặt phòng', 'API đặt phòng khách sạn',
    ['Module và provider', 'DTO đặt phòng', 'Truy vấn phòng trống', 'Guard phân quyền', 'Transaction nhận phòng', 'Kiểm thử e2e']],
  [8, 'Kiểm thử', 'Kiểm thử đơn vị với Vitest', 'Bộ kiểm thử giỏ hàng',
    ['Cấu trúc test case', 'Assertion giá tiền', 'Mock dịch vụ kho', 'Dữ liệu biên', 'Báo cáo độ phủ']],
  [8, 'Frontend', 'Vue 3 cho trang quản trị', 'Bảng quản lý đơn hàng',
    ['Component Vue', 'Dữ liệu phản ứng', 'Form cập nhật', 'Điều hướng Vue Router', 'Kho trạng thái Pinia', 'Bảng phân trang']],
  [9, 'Cơ sở dữ liệu', 'Tối ưu hiệu năng MySQL', 'Bộ truy vấn tìm kiếm đơn hàng',
    ['Nhật ký truy vấn chậm', 'Kế hoạch thực thi', 'Chỉ mục ghép', 'Chi phí JOIN', 'Đo thời gian phản hồi']],
  [9, 'Mobile', 'SwiftUI cho ứng dụng theo dõi thói quen', 'Nhật ký thói quen iOS',
    ['View và modifier', 'State và binding', 'Danh sách thói quen', 'Điều hướng chi tiết', 'Biểu đồ tiến độ', 'Lưu trữ SwiftData']],
  [9, 'DevOps', 'Triển khai ứng dụng với Kubernetes', 'Cụm triển khai dịch vụ web',
    ['Manifest Pod', 'Quản lý Deployment', 'Định tuyến Service', 'Cấu hình ConfigMap', 'Kiểm tra readiness', 'Rolling update', 'Khôi phục phiên bản']],
  [10, 'Dữ liệu', 'Phân tích hành vi học viên bằng SQL', 'Báo cáo tiến độ học tập',
    ['Sự kiện học tập', 'Phiên học theo ngày', 'Tỷ lệ hoàn thành', 'Phân tích cohort', 'Đối chiếu số liệu']],
  [10, 'Backend', 'Xử lý công việc nền với Redis và BullMQ', 'Dịch vụ gửi thông báo',
    ['Kết nối Redis', 'Tạo hàng đợi', 'Worker gửi tin', 'Chính sách thử lại', 'Lịch gửi định kỳ', 'Theo dõi job']],
  [10, 'Kiểm thử', 'Kiểm thử ứng dụng Python với pytest', 'Bộ kiểm thử hệ thống tính phí',
    ['Fixture hóa đơn', 'Tham số hóa trường hợp', 'Mock cổng thanh toán', 'Kiểm tra ngoại lệ', 'Đo độ phủ nhánh']],
];

async function accountId(db, email, name, role, password) {
  await db.execute(
    'INSERT INTO users (email, full_name, role, password) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE id = id',
    [email, name, role, password],
  );
  const [[account]] = await db.execute('SELECT id, role FROM users WHERE email = ?', [email]);
  if (account.role !== role) throw new Error(`Tài khoản ${email} đã tồn tại với vai trò khác.`);
  return account.id;
}

async function saveCourse(db, details, legacyAuthorId) {
  const { title, description, price, authorId, categoryId } = details;
  // Nhận diện cả khóa của seed cũ bằng tác giả, tiêu đề và ảnh mẫu.
  const [[existing]] = await db.execute(
    `SELECT id FROM courses WHERE title = ? AND
       (author_id = ? OR (author_id = ? AND thumbnail_url LIKE 'https://placehold.co/600x400?text=%'))
     ORDER BY id LIMIT 1`, [title, authorId, legacyAuthorId],
  );
  const values = [description, price, thumbnail, authorId, categoryId];
  if (existing) {
    await db.execute(
      `UPDATE courses SET description = ?, price = ?, thumbnail_url = ?, author_id = ?,
       category_id = ?, status = 'APPROVED' WHERE id = ?`, [...values, existing.id],
    );
    return existing.id;
  }
  const [result] = await db.execute(
    `INSERT INTO courses (description, price, thumbnail_url, author_id, category_id, title, status)
     VALUES (?, ?, ?, ?, ?, ?, 'APPROVED')`, [...values, title],
  );
  return result.insertId;
}

async function saveChapter(db, courseId, topic, order, project) {
  const [[section]] = await db.execute(
    'SELECT id FROM sections WHERE course_id = ? AND order_index = ? ORDER BY id LIMIT 1',
    [courseId, order],
  );
  const title = `Chương ${order}: ${topic}`;
  let sectionId = section?.id;
  if (sectionId) {
    await db.execute('UPDATE sections SET title = ? WHERE id = ?', [title, sectionId]);
  } else {
    const [result] = await db.execute(
      'INSERT INTO sections (course_id, title, order_index) VALUES (?, ?, ?)', [courseId, title, order],
    );
    sectionId = result.insertId;
  }

  const [existing] = await db.execute(
    'SELECT id, order_index FROM lessons WHERE section_id = ? ORDER BY id', [sectionId],
  );
  const lessons = [
    `Tìm hiểu ${topic}`,
    `Thực hành ${topic} trong dự án “${project}”`,
    `Kiểm tra kết quả và sửa lỗi khi thực hiện ${topic}`,
  ];
  for (const [index, name] of lessons.entries()) {
    const position = index + 1;
    const lessonTitle = `Bài ${order}.${position}: ${name}`;
    const lesson = existing.find((row) => row.order_index === position);
    if (lesson) {
      await db.execute('UPDATE lessons SET title = ?, video_url = ? WHERE id = ?', [lessonTitle, video, lesson.id]);
    } else {
      await db.execute(
        'INSERT INTO lessons (section_id, title, video_url, order_index) VALUES (?, ?, ?, ?)',
        [sectionId, lessonTitle, video, position],
      );
    }
  }
}

async function seedDatabase() {
  const password = await bcrypt.hash('123456', 10);
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const admin = await accountId(db, 'admin@eduverse.vn', 'Quản Trị Viên EduVerse', 'ADMIN', password);
    const users = [];
    for (const [index, name] of authors.entries()) {
      users.push(await accountId(db, `user${index + 1}@eduverse.vn`, name, 'USER', password));
    }
    const categories = new Map();
    for (const category of new Set(catalog.map((course) => course[1]))) {
      await db.execute('INSERT INTO categories (name) VALUES (?) ON DUPLICATE KEY UPDATE id = id', [category]);
      const [[row]] = await db.execute('SELECT id FROM categories WHERE name = ?', [category]);
      categories.set(category, row.id);
    }

    const legacyAuthors = [admin, users[0], users[0], admin, users[1]];
    const courseIds = [];
    let chapterCount = 0;
    for (const [index, [author, category, title, project, chapters]] of catalog.entries()) {
      const courseId = await saveCourse(db, {
        title, description: `Xây dựng ${project} qua ${chapters.length} chương thực hành.`,
        price: index === 3 ? 0 : 299000 + (index % 6) * 50000,
        authorId: users[author - 1], categoryId: categories.get(category),
      }, legacyAuthors[index] ?? null);
      courseIds.push(courseId);
      for (const [position, topic] of chapters.entries()) {
        await saveChapter(db, courseId, topic, position + 1, project);
      }
      chapterCount += chapters.length;
    }
    // Hai lượt đăng ký mẫu của phiên bản seed ban đầu.
    for (const [userId, courseId] of [[users[1], courseIds[0]], [users[2], courseIds[3]]]) {
      await db.execute(
        'INSERT INTO enrollments (user_id, course_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id',
        [userId, courseId],
      );
    }
    await db.commit();
    console.log(`Đã seed 1 admin, ${users.length} user, ${categories.size} danh mục, ${courseIds.length} khóa học, ${chapterCount} chương và ${chapterCount * 3} bài video.`);
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    db.release();
  }
}

try {
  await seedDatabase();
} catch (error) {
  console.error('Lỗi khi seed dữ liệu:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
