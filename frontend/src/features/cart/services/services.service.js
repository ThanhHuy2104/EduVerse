import api from '../../../services/api.js';

// Lấy danh sách khóa học trong giỏ hàng của người dùng hiện tại.
export const getCartItems = async (signal) => {
  const response = await api.get('/cart', { signal });
  return response.data.data.map((item) => ({
    id: item.courseId,
    title: item.title,
    thumbnail: item.thumbnail_url,
    price: Number(item.price),
    rating:
      item.averageRating !== null && item.averageRating !== undefined
        ? Number(Number(item.averageRating).toFixed(1))
        : null,
  }));
}

// Thêm một khóa học vào giỏ hàng theo courseId.
export const addCartItem = async (courseId) => {
  await api.post(`/cart/${courseId}`);
}

// Xóa một khóa học khỏi giỏ hàng theo courseId.
export const removeCartItem = async (courseId) => {
  await api.delete(`/cart/${courseId}`);
}

// Thanh toán các khóa học được chọn trong mảng courseIds.
export const checkoutCart = async (courseIds) => {
  await api.post('/cart/checkout', { courseIds });
}