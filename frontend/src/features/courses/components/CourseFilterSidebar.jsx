import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Star } from 'lucide-react';
import {
  DURATION_OPTIONS,
  PRICE_OPTIONS,
  RATING_OPTIONS,
} from '../data/sampleCourses.js';

function FilterSection({ title, defaultOpen = true, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-zinc-200 py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between text-left text-sm font-bold text-zinc-900"
      >
        <span>{title}</span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-zinc-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-zinc-500" />
        )}
      </button>
      {isOpen && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

export default function CourseFilterSidebar({
  courses,
  filters,
  hasActiveFilters,
  onToggleArrayFilter,
  onChangeFilter,
  onResetFilters,
}) {
  const categories = Array.from(new Set(courses.map((c) => c.category)));

  return (
    <aside className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
        <h2 className="text-base font-bold text-zinc-900">Bộ lọc khóa học</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-900 hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại
          </button>
        )}
      </div>

      {/* Danh mục */}
      <FilterSection title="Danh mục">
        {categories.map((cat) => {
          const count = courses.filter((c) => c.category === cat).length;
          const checked = filters.categories.includes(cat);

          return (
            <label
              key={cat}
              className="flex cursor-pointer items-center justify-between text-sm text-zinc-700 hover:text-zinc-950"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleArrayFilter('categories', cat)}
                  className="h-4 w-4 rounded border-zinc-300 accent-blue-900"
                />
                <span>{cat}</span>
              </span>
              <span className="text-xs text-zinc-400">({count})</span>
            </label>
          );
        })}
      </FilterSection>

      {/* Đánh giá kiểu Udemy */}
      <FilterSection title="Đánh giá">
        {RATING_OPTIONS.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700 hover:text-zinc-950"
          >
            <input
              type="radio"
              name="rating-filter"
              checked={filters.minRating === opt.value}
              onChange={() => onChangeFilter('minRating', opt.value)}
              className="h-4 w-4 accent-blue-900"
            />
            {opt.value > 0 ? (
              <span className="flex items-center gap-1.5">
                <span className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }, (_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < Math.floor(opt.value)
                          ? 'fill-current'
                          : 'fill-zinc-200 text-zinc-200'
                      }`}
                    />
                  ))}
                </span>
                <span>{opt.label}</span>
              </span>
            ) : (
              <span>{opt.label}</span>
            )}
          </label>
        ))}
      </FilterSection>

      {/* Giá */}
      <FilterSection title="Mức giá">
        {PRICE_OPTIONS.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700 hover:text-zinc-950"
          >
            <input
              type="radio"
              name="price-filter"
              checked={filters.price === opt.value}
              onChange={() => onChangeFilter('price', opt.value)}
              className="h-4 w-4 accent-blue-900"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </FilterSection>

      {/* Thời lượng */}
      <FilterSection title="Thời lượng video" defaultOpen={false}>
        {DURATION_OPTIONS.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700 hover:text-zinc-950"
          >
            <input
              type="checkbox"
              checked={filters.durations.includes(opt.value)}
              onChange={() => onToggleArrayFilter('durations', opt.value)}
              className="h-4 w-4 rounded border-zinc-300 accent-blue-900"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </FilterSection>
    </aside>
  );
}
