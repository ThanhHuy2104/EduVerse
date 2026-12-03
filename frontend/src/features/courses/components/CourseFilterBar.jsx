import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import {
  DURATION_OPTIONS,
  PRICE_OPTIONS,
  RATING_OPTIONS,
} from '../data/sampleCourses.js';

const FilterSection = ({ title, open, setOpen, children }) => {
  const active = open === title;
  const container = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!active) return;
    const dismiss = (event) => {
      if (!container.current.contains(event.target)) setOpen(null);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [active, setOpen]);

  return (
    <div ref={container} className="sm:relative" onKeyDown={(event) => {
      if (active && event.key === 'Escape') {
        setOpen(null);
        trigger.current.focus();
      }
    }}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={active}
        onClick={() => setOpen(active ? null : title)}
        className="flex cursor-pointer items-center gap-2 py-2 text-sm text-zinc-700 hover:text-blue-900"
      >
        {title}
        <ChevronDown className={`h-4 w-4 transition-transform ${active ? 'rotate-180' : ''}`} />
      </button>
      {active && (
        <div className="absolute inset-x-0 z-20 max-h-72 space-y-3 overflow-y-auto rounded-lg border border-zinc-200 bg-white p-4 shadow-lg sm:inset-x-auto sm:left-0 sm:w-64">
          {children}
        </div>
      )}
    </div>
  );
}

const CourseFilterBar = ({
  courses,
  filters,
  onToggleArrayFilter,
  onChangeFilter,
}) => {
  const [open, setOpen] = useState(null);
  const categories = Array.from(new Set(courses.map((c) => c.category)));

  return (
    <div className="relative flex flex-wrap items-center gap-x-5">
      <span className="text-sm font-medium text-zinc-900">Bộ lọc:</span>
      {/* Danh mục */}
      <FilterSection open={open} setOpen={setOpen} title="Danh mục">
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
      <FilterSection open={open} setOpen={setOpen} title="Đánh giá">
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
      <FilterSection open={open} setOpen={setOpen} title="Mức giá">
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
      {courses.some((course) => course.durationHours != null) && (
      <FilterSection open={open} setOpen={setOpen} title="Thời lượng video">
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
      )}
    </div>
  );
};

export default CourseFilterBar;
