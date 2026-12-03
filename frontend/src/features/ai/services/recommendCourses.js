import { sampleCourses } from '../../courses/data/sampleCourses.js';

const CATEGORY_KEYWORDS = [
  { category: 'Backend', keywords: ['backend', 'node', 'express', 'nestjs', 'api'] },
  { category: 'Frontend', keywords: ['frontend', 'react', 'javascript', 'js', 'tailwind', 'ui'] },
  { category: 'Cơ sở dữ liệu', keywords: ['sql', 'mysql', 'database', 'cơ sở dữ liệu', 'db'] },
  { category: 'DevOps', keywords: ['devops', 'docker', 'cloud', 'ci/cd', 'deploy'] },
  { category: 'AI & Data', keywords: ['ai', 'gemini', 'llm', 'data', 'chatbot'] },
];

const extractCategory = (text) => {
  for (const item of CATEGORY_KEYWORDS) {
    if (item.keywords.some((kw) => text.includes(kw))) {
      return item.category;
    }
  }
  return null;
}

const extractMaxPrice = (text) => {
  if (text.includes('miễn phí') || text.includes('free')) {
    return 0;
  }

  const trMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(?:tr|triệu|m)\b/);
  if (trMatch) {
    return Number(trMatch[1].replace(',', '.')) * 1000000;
  }

  const kMatch = text.match(/(\d+(?:[.,]\d+)?)\s*k\b/);
  if (kMatch) {
    return Number(kMatch[1].replace(',', '.')) * 1000;
  }

  const vndMatch = text.match(/(\d{3,3}(?:[.,]\d{3})+)\s*(?:đ|vnd)?/);
  if (vndMatch) {
    return Number(vndMatch[1].replace(/[.,]/g, ''));
  }

  return null;
}

const extractMinRating = (text) => {
  const starMatch = text.match(/(\d+(?:[.,]\d+)?)\s*sao/);
  if (starMatch) {
    return Number(starMatch[1].replace(',', '.'));
  }
  return 0;
}

const toPriceBucket = (maxPrice) => {
  if (maxPrice === null) return null;
  if (maxPrice <= 200000) return '0-200k';
  if (maxPrice <= 500000) return '200k-500k';
  if (maxPrice <= 1000000) return '500k-1m';
  return '1m+';
}

export const recommendCoursesFromPrompt = (prompt) => {
  const normalized = prompt.trim().toLowerCase();
  const category = extractCategory(normalized);
  const maxPrice = extractMaxPrice(normalized);
  const minRating = extractMinRating(normalized);

  const exactMatches = sampleCourses
    .filter((course) => {
      if (category && course.category !== category) return false;
      if (maxPrice !== null && course.price > maxPrice) return false;
      if (minRating > 0 && course.rating < minRating) return false;
      return true;
    })
    .sort((a, b) => b.rating - a.rating || b.students - a.students);

  let results = exactMatches.slice(0, 3);
  let reply = '';

  if (results.length > 0) {
    const parts = [];
    if (category) parts.push(`chủ đề ${category}`);
    if (maxPrice !== null) {
      parts.push(
        maxPrice === 0
          ? 'miễn phí'
          : `giá tối đa ${new Intl.NumberFormat('vi-VN').format(maxPrice)}đ`
      );
    }
    if (minRating > 0) parts.push(`từ ${minRating} sao trở lên`);

    const summary = parts.length > 0 ? ` (${parts.join(', ')})` : '';
    reply = `Mình gợi ý cho bạn ${results.length} khóa học phù hợp${summary}:`;
  } else {
    // Fallback: giữ category nếu có và chọn 3 khóa đánh giá cao nhất
    const fallbackPool = category
      ? sampleCourses.filter((c) => c.category === category)
      : sampleCourses;
    results = [...fallbackPool]
      .sort((a, b) => b.rating - a.rating || a.price - b.price)
      .slice(0, 3);
    reply =
      'Chưa có khóa học khớp 100% tiêu chí giá/sao, nhưng đây là 3 gợi ý gần nhất cho bạn:';
  }

  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (minRating > 0) params.set('minRating', String(minRating));
  const priceBucket = toPriceBucket(maxPrice);
  if (priceBucket && exactMatches.length > 0) {
    params.set('price', priceBucket);
  }

  const queryString = params.toString();
  const viewAllUrl = queryString ? `/courses?${queryString}` : '/courses';

  return {
    reply,
    courses: results,
    viewAllUrl,
  };
}
