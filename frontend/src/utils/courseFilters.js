export const INITIAL_FILTERS = {
  categories: [],
  minRating: 0,
  price: 'all',
  durations: [],
  sortBy: 'popular',
};

export const SORT_OPTIONS = [
  { value: 'popular', label: 'Phổ biến nhất' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
  { value: 'price-asc', label: 'Giá: Thấp đến cao' },
  { value: 'price-desc', label: 'Giá: Cao đến thấp' },
];

const matchesPrice = (price, selectedRange) => {
  if (selectedRange === '0-200k') return price >= 0 && price <= 200000;
  if (selectedRange === '200k-500k') return price > 200000 && price <= 500000;
  if (selectedRange === '500k-1m') return price > 500000 && price <= 1000000;
  if (selectedRange === '1m+') return price > 1000000;
  return true;
}

const matchesDuration = (hours, selectedDurations) => {
  if (selectedDurations.length === 0) return true;
  return selectedDurations.some((bucket) => {
    if (bucket === 'short') return hours < 10;
    if (bucket === 'medium') return hours >= 10 && hours <= 20;
    if (bucket === 'long') return hours > 20;
    return true;
  });
}

export const buildFiltersFromParams = (searchParams) => {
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

export const filterAndSortCourses = (courses, filters, searchQuery = '') => {
  const keyword = searchQuery.toLowerCase();

  const matched = courses.filter((course) => {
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

  return matched.sort((a, b) => {
    if (filters.sortBy === 'rating') return b.rating - a.rating;
    if (filters.sortBy === 'price-asc') return a.price - b.price;
    if (filters.sortBy === 'price-desc') return b.price - a.price;
    return b.students - a.students;
  });
}
