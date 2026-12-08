import { useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import CourseCard from '../components/CourseCard.jsx';
import CourseFilterBar from '../components/CourseFilterBar.jsx';
import { DURATION_OPTIONS, PRICE_OPTIONS } from '../data/sampleCourses.js';
import { getCourses } from '../services/course.service.js';
import { AuthContext } from '../../../contexts/AuthContext.jsx';
import { getMyCourses } from '../../enrollments/services/enrollment.service.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';

import {
  INITIAL_FILTERS,
  SORT_OPTIONS,
  buildFiltersFromParams,
  filterAndSortCourses,
} from '../../../utils/courseFilters.js';

const CoursesPage = (props) => {
  const { accessToken } = useContext(AuthContext);
  return <CourseList key={accessToken || 'guest'} signedIn={!!accessToken} {...props} />;
};

const CourseList = ({ showFilters = true, limit, signedIn }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const paramKey = `${searchParams.get('category') || ''}|${searchParams.get('minRating') || ''}|${searchParams.get('price') || ''}`;
  const [prevParamKey, setPrevParamKey] = useState(paramKey);
  const [filters, setFilters] = useState(() => buildFiltersFromParams(searchParams));
  const [courses, setCourses] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [purchasedLessons, setPurchasedLessons] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCourses() {
      try {
        const list = await getCourses();
        if (controller.signal.aborted) return;
        let purchased = [];
        if (signedIn) {
          try {
            purchased = await getMyCourses(controller.signal);
          } catch {
            purchased = null;
          }
        }
        if (controller.signal.aborted) return;
        setPurchasedLessons(purchased && new Map(purchased.map((course) => [course.id, course.firstLessonId])));
        setCourses(list);
      } catch (err) {
        if (!controller.signal.aborted) setLoadError(err);
      }
    }
    loadCourses();
    return () => controller.abort();
  }, [signedIn, reloadCount]);

  if (paramKey !== prevParamKey) {
    setPrevParamKey(paramKey);
    if (searchParams.get('category') || searchParams.get('minRating') || searchParams.get('price')) {
      setFilters((prev) => ({
        ...buildFiltersFromParams(searchParams),
        sortBy: prev.sortBy,
      }));
    }
  }

  const searchQuery = (searchParams.get('q') || '').trim();

  const hasActiveFilters =
    searchQuery !== '' ||
    filters.categories.length > 0 ||
    filters.minRating > 0 ||
    filters.price !== 'all' ||
    filters.durations.length > 0;

  if (loadError) {
    if (!showFilters) {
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
  if (courses === null) return <p role="status">Đang tải khóa học…</p>;

  const results = showFilters ? filterAndSortCourses(courses, filters, searchQuery) : courses;
  const filteredCourses = limit ? results.slice(0, limit) : results;

  const handleToggleArrayFilter = (key, value) => {
    setFilters((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((item) => item !== value) : [...prev[key], value],
      };
    });
  };

  const handleChangeFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearSearch = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    navigate({ pathname: location.pathname, search: next.toString() }, { replace: true });
  };

  const handleResetFilters = () => {
    setFilters((prev) => ({ ...INITIAL_FILTERS, sortBy: prev.sortBy }));
    navigate(location.pathname, { replace: true });
  };

  if (!showFilters) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredCourses.map((course) => (
          <CourseCard key={course.id} course={course} purchased={purchasedLessons?.has(course.id)} firstLessonId={purchasedLessons?.get(course.id)} />
        ))}
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="space-y-3 border-b border-zinc-200 pb-4">
        <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Tất cả khóa học</h1>
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
          <CourseFilterBar
            courses={courses}
            filters={filters}
            onToggleArrayFilter={handleToggleArrayFilter}
            onChangeFilter={handleChangeFilter}
          />
          <div className="flex flex-wrap items-center gap-x-5 text-sm text-zinc-700">
            <label className="flex items-center gap-2">
              Sắp xếp theo:
              <select
                value={filters.sortBy}
                onChange={(e) => handleChangeFilter('sortBy', e.target.value)}
                className="cursor-pointer bg-transparent py-2 text-zinc-900"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </label>
            <span aria-live="polite">{filteredCourses.length} khóa học</span>
          </div>
        </div>

        {/* Các tag filter đang bật */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100"
              >
                Từ khóa: &ldquo;{searchQuery}&rdquo;
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {filters.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleToggleArrayFilter('categories', cat)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100"
              >
                {cat}
                <X className="h-3.5 w-3.5" />
              </button>
            ))}
            {filters.minRating > 0 && (
              <button
                type="button"
                onClick={() => handleChangeFilter('minRating', 0)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100"
              >
                Từ {filters.minRating} sao
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {filters.price !== 'all' && (
              <button
                type="button"
                onClick={() => handleChangeFilter('price', 'all')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100"
              >
                {PRICE_OPTIONS.find((opt) => opt.value === filters.price)?.label || filters.price}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {filters.durations.map((dur) => {
              const label = DURATION_OPTIONS.find((opt) => opt.value === dur)?.label || dur;
              return (
                <button
                  key={dur}
                  type="button"
                  onClick={() => handleToggleArrayFilter('durations', dur)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100"
                >
                  {label}
                  <X className="h-3.5 w-3.5" />
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleResetFilters}
              className="cursor-pointer text-xs font-semibold text-zinc-600 underline hover:text-zinc-900"
            >
              Xóa tất cả
            </button>
          </div>
        )}
      </div>

      {filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-zinc-900">
            Không tìm thấy khóa học phù hợp
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Thử bỏ bớt điều kiện lọc hoặc tìm với từ khóa khác.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 cursor-pointer rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} purchased={purchasedLessons?.has(course.id)} firstLessonId={purchasedLessons?.get(course.id)} />
          ))}
        </div>
      )}
    </section>
  );
};

export default CoursesPage;
