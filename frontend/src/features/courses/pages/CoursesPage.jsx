import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import CourseCard from '../../../components/CourseCard.jsx';
import CourseFilterSidebar from '../components/CourseFilterSidebar.jsx';
import { DURATION_OPTIONS, PRICE_OPTIONS, sampleCourses } from '../data/sampleCourses.js';

const INITIAL_FILTERS = {
  categories: [],
  minRating: 0,
  price: 'all',
  durations: [],
  sortBy: 'popular',
};

const SORT_OPTIONS = [
  { value: 'popular', label: 'Phổ biến nhất' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
  { value: 'price-asc', label: 'Giá: Thấp đến cao' },
  { value: 'price-desc', label: 'Giá: Cao đến thấp' },
];

function matchesPrice(price, selectedRange) {
  if (selectedRange === '0-200k') return price >= 0 && price <= 200000;
  if (selectedRange === '200k-500k') return price > 200000 && price <= 500000;
  if (selectedRange === '500k-1m') return price > 500000 && price <= 1000000;
  if (selectedRange === '1m+') return price > 1000000;
  return true;
}

function matchesDuration(hours, selectedDurations) {
  if (selectedDurations.length === 0) return true;
  return selectedDurations.some((bucket) => {
    if (bucket === 'short') return hours < 10;
    if (bucket === 'medium') return hours >= 10 && hours <= 20;
    if (bucket === 'long') return hours > 20;
    return true;
  });
}

function buildFiltersFromParams(searchParams) {
  const category = searchParams.get('category');
  const minRating = Number(searchParams.get('minRating')) || 0;
  const price = searchParams.get('price') || 'all';

  return {
    ...INITIAL_FILTERS,
    categories: category ? [category] : [],
    minRating,
    price,
  };
}

export default function CoursesPage({ showFilters = true, limit }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramKey = `${searchParams.get('category') || ''}|${searchParams.get('minRating') || ''}|${searchParams.get('price') || ''}`;
  const [prevParamKey, setPrevParamKey] = useState(paramKey);
  const [filters, setFilters] = useState(() => buildFiltersFromParams(searchParams));
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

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

  const filteredCourses = useMemo(() => {
    if (!showFilters) {
      return limit ? sampleCourses.slice(0, limit) : sampleCourses;
    }

    const keyword = searchQuery.toLowerCase();

    const matched = sampleCourses.filter((course) => {
      if (
        keyword &&
        !course.title.toLowerCase().includes(keyword) &&
        !course.instructor.toLowerCase().includes(keyword) &&
        !course.category.toLowerCase().includes(keyword)
      ) {
        return false;
      }
      if (filters.categories.length > 0 && !filters.categories.includes(course.category)) {
        return false;
      }
      if (course.rating < filters.minRating) {
        return false;
      }
      if (!matchesPrice(course.price, filters.price)) {
        return false;
      }
      if (!matchesDuration(course.durationHours, filters.durations)) {
        return false;
      }
      return true;
    });

    const sorted = [...matched].sort((a, b) => {
      if (filters.sortBy === 'rating') return b.rating - a.rating;
      if (filters.sortBy === 'price-asc') return a.price - b.price;
      if (filters.sortBy === 'price-desc') return b.price - a.price;
      return b.students - a.students;
    });

    return limit ? sorted.slice(0, limit) : sorted;
  }, [filters, limit, searchQuery, showFilters]);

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
    setSearchParams(next, { replace: true });
  };

  const handleResetFilters = () => {
    setFilters((prev) => ({ ...INITIAL_FILTERS, sortBy: prev.sortBy }));
    setSearchParams({}, { replace: true });
  };

  if (!showFilters) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Tiêu đề & Thanh công cụ kiểu Udemy / Coursera */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Tất cả khóa học</h1>
            <p className="mt-1 text-sm text-zinc-500">
              Lọc theo danh mục, đánh giá, mức giá và thời lượng phù hợp với lộ trình của bạn
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
            <button
              type="button"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Bộ lọc
            </button>

            <span className="text-sm font-medium text-zinc-600">
              <strong className="text-zinc-900">{filteredCourses.length}</strong> khóa học
            </span>

            <select
              value={filters.sortBy}
              onChange={(e) => handleChangeFilter('sortBy', e.target.value)}
              aria-label="Sắp xếp khóa học"
              className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 focus:border-blue-900 focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sắp xếp: {opt.label}
                </option>
              ))}
            </select>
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

      {/* Bố cục 2 cột: Sidebar bộ lọc + Danh sách khóa học */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className={`lg:w-64 lg:shrink-0 ${mobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
          <CourseFilterSidebar
            courses={sampleCourses}
            filters={filters}
            hasActiveFilters={hasActiveFilters}
            onToggleArrayFilter={handleToggleArrayFilter}
            onChangeFilter={handleChangeFilter}
            onResetFilters={handleResetFilters}
          />
        </div>

        <div className="flex-1">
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
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
