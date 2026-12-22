import { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import CourseCard from '../components/CourseCard.jsx';
import { getCourseCategories, getCourses } from '../services/course.service.js';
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
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [minRating, setMinRating] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [page, setPage] = useState(1);
  const [courses, setCourses] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [purchasedLessons, setPurchasedLessons] = useState(() => signedIn ? null : new Map());

  useEffect(() => {
    if (limit) return;
    let active = true;
    async function loadCategories() {
      try {
        const list = await getCourseCategories();
        if (active) setCategories(list);
      } catch {
        if (active) setCategories([]);
      }
    }
    loadCategories();
    return () => { active = false; };
  }, [limit]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    let active = true;
    async function loadCourses() {
      try {
        setLoadError(null);
        setCourses(null);
        const result = await getCourses(query, categoryId, minRating, priceRange, sortBy, page);
        if (!active) return;
        setCourses(result.courses);
        setPagination(result.pagination);
      } catch (err) {
        if (active) setLoadError(err);
      }
    }
    loadCourses();
    return () => { active = false; };
  }, [query, categoryId, minRating, priceRange, sortBy, page, reloadCount]);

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
          {query && <p className="mt-2 text-sm">{pagination?.total ?? courses.length} kết quả · <Link to="/courses" className="text-blue-900 underline">Xóa tìm kiếm</Link></p>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-1 text-sm">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-medium text-zinc-900">Bộ lọc:</span>
              <label className="relative inline-flex items-center">
                <select
                  aria-label="Danh mục"
                  className="appearance-none rounded-md border-none bg-transparent px-2 py-1.5 pr-7 outline-none transition-colors hover:bg-zinc-100 focus:border-none focus:bg-zinc-50 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                  value={categoryId}
                  onChange={(event) => {
                    setCategoryId(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Tất cả danh mục</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2 h-4 w-4" />
              </label>
              <label className="relative inline-flex items-center">
                <select
                  aria-label="Đánh giá tối thiểu"
                  className="appearance-none rounded-md border-none bg-transparent px-2 py-1.5 pr-7 outline-none transition-colors hover:bg-zinc-100 focus:border-none focus:bg-zinc-50 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                  value={minRating}
                  onChange={(event) => {
                    setMinRating(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Tất cả đánh giá</option>
                  <option value="3">Từ 3 sao</option>
                  <option value="4">Từ 4 sao</option>
                  <option value="4.5">Từ 4,5 sao</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2 h-4 w-4" />
              </label>
              <label className="relative inline-flex items-center">
                <select
                  aria-label="Mức giá"
                  className="appearance-none rounded-md border-none bg-transparent px-2 py-1.5 pr-7 outline-none transition-colors hover:bg-zinc-100 focus:border-none focus:bg-zinc-50 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                  value={priceRange}
                  onChange={(event) => {
                    setPriceRange(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Tất cả mức giá</option>
                  <option value="under_200000">Dưới 200.000đ</option>
                  <option value="200000_500000">Trên 200.000đ đến 500.000đ</option>
                  <option value="500000_1000000">Trên 500.000đ đến 1.000.000đ</option>
                  <option value="over_1000000">Trên 1.000.000đ</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2 h-4 w-4" />
              </label>
            </div>
            <div className="flex items-center gap-2 text-zinc-700">
              <span>Sắp xếp theo:</span>
              <label className="relative inline-flex items-center">
                <select
                  aria-label="Sắp xếp khóa học"
                  className="appearance-none rounded-md border-none bg-transparent px-2 py-1.5 pr-7 outline-none transition-colors hover:bg-zinc-100 focus:border-none focus:bg-zinc-50 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Mặc định</option>
                  <option value="popular">Phổ biến nhất</option>
                  <option value="rating_desc">Đánh giá cao nhất</option>
                  <option value="price_asc">Giá: Thấp đến cao</option>
                  <option value="price_desc">Giá: Cao đến thấp</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2 h-4 w-4" />
              </label>
            </div>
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
      {!limit && pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-2" aria-label="Phân trang khóa học">
          <button
            type="button"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={page <= 1}
            onClick={() => setPage((currentPage) => currentPage - 1)}
          >
            Trước
          </button>
          <span className="text-sm text-zinc-600">Trang {pagination.page} / {pagination.totalPages}</span>
          <button
            type="button"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((currentPage) => currentPage + 1)}
          >
            Sau
          </button>
        </div>
      )}
    </section>
  );
};

export default CoursesPage;
