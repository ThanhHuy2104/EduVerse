import { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import CourseCard from '../components/CourseCard.jsx';
import { getCourses } from '../services/course.service.js';
import { AuthContext } from '../../../contexts/AuthContext.jsx';
import { getMyCourses } from '../../enrollments/services/enrollment.service.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';

const CoursesPage = (props) => {
  const { accessToken } = useContext(AuthContext);
  return <CourseList key={accessToken || 'guest'} signedIn={!!accessToken} {...props} />;
};

const CourseList = ({ limit, signedIn }) => {
  const location = useLocation();
  const query = limit ? '' : (new URLSearchParams(location.search).get('q') || '').trim();
  const [courses, setCourses] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [purchasedLessons, setPurchasedLessons] = useState(() => signedIn ? null : new Map());

  useEffect(() => {
    let active = true;
    async function loadCourses() {
      try {
        setLoadError(null);
        setCourses(null);
        const list = await getCourses(query);
        if (!active) return;
        setCourses(list);
      } catch (err) {
        if (active) setLoadError(err);
      }
    }
    loadCourses();
    return () => { active = false; };
  }, [query, reloadCount]);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    async function loadPurchases() {
      try {
        const purchased = await getMyCourses();
        if (active) {
          setPurchasedLessons(new Map(purchased.map((course) => [course.id, course.firstLessonId])));
        }
      } catch {
        if (active) setPurchasedLessons(null);
      }
    }
    loadPurchases();
    return () => { active = false; };
  }, [signedIn, reloadCount]);

  if (loadError) {
    if (limit) {
      return <p role="alert">Không thể tải danh sách khóa học. Vui lòng thử lại sau.</p>;
    }
    return (
      <ErrorPage
        error={loadError}
        title="Không thể tải danh sách khóa học"
        onRetry={() => {
          setLoadError(null);
          setReloadCount((count) => count + 1);
        }}
      />
    );
  }
  if (!courses) return <p role="status">Đang tải khóa học…</p>;
  const visibleCourses = limit ? courses.slice(0, limit) : courses;
  return (
    <section className="space-y-6">
      {!limit && (
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">{query ? `Kết quả cho “${query}”` : "Tất cả khóa học"}</h1>
          {query && <p className="mt-2 text-sm">{courses.length} kết quả · <Link to="/courses" className="text-blue-900 underline">Xóa tìm kiếm</Link></p>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-y border-zinc-200 py-3 text-sm">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-medium text-zinc-900">Bộ lọc:</span>
              <select aria-label="Danh mục" className="cursor-pointer bg-transparent py-1">
                <option>Danh mục</option>
                {[...new Set(courses.map((course) => course.category))].map((name) => <option key={name}>{name}</option>)}
              </select>
              <select aria-label="Đánh giá" className="cursor-pointer bg-transparent py-1">
                <option>Đánh giá</option>
                <option>Từ 3 sao</option>
                <option>Từ 4 sao</option>
                <option>Từ 4,5 sao</option>
              </select>
              <select aria-label="Mức giá" className="cursor-pointer bg-transparent py-1">
                <option>Mức giá</option>
                <option>Đến 200.000đ</option>
                <option>Trên 200.000đ đến 500.000đ</option>
                <option>Trên 500.000đ đến 1.000.000đ</option>
                <option>Trên 1.000.000đ</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-zinc-700">
              Sắp xếp theo:
              <select className="cursor-pointer rounded border border-zinc-200 bg-white px-2 py-1">
                <option>Mặc định</option>
                <option>Phổ biến nhất</option>
                <option>Đánh giá cao nhất</option>
                <option>Giá: Thấp đến cao</option>
                <option>Giá: Cao đến thấp</option>
              </select>
            </label>
          </div>
        </div>
      )}
      {visibleCourses.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCourses.map((course) => (
            <CourseCard key={course.id} course={course} purchased={purchasedLessons?.has(course.id)} firstLessonId={purchasedLessons?.get(course.id)} />
          ))}
        </div>
      ) : <p>Không tìm thấy khóa học phù hợp.</p>}
    </section>
  );
};

export default CoursesPage;
