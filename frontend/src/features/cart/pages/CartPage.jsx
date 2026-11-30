import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShoppingCart, Star, Trash2 } from 'lucide-react';
import { formatVND } from '../../../data/mockData.js';
import { sampleCourses } from '../../courses/data/sampleCourses.js';

export default function CartPage() {
  const [cartItems, setCartItems] = useState(() => sampleCourses.slice(0, 2));
  const [selectedIds, setSelectedIds] = useState(() =>
    sampleCourses.slice(0, 2).map((item) => item.id)
  );
  const [checkedOut, setCheckedOut] = useState(false);

  const selectedItems = cartItems.filter((item) => selectedIds.includes(item.id));
  const totalPrice = selectedItems.reduce((sum, item) => sum + item.price, 0);
  const allSelected =
    cartItems.length > 0 && cartItems.every((item) => selectedIds.includes(item.id));

  const handleToggleItem = (courseId) => {
    setCheckedOut(false);
    setSelectedIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const handleToggleAll = () => {
    setCheckedOut(false);
    setSelectedIds(allSelected ? [] : cartItems.map((item) => item.id));
  };

  const handleRemoveItem = (courseId) => {
    setCheckedOut(false);
    setCartItems((prev) => prev.filter((item) => item.id !== courseId));
    setSelectedIds((prev) => prev.filter((id) => id !== courseId));
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) return;
    setCheckedOut(true);
    setCartItems((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
    setSelectedIds([]);
  };

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Giỏ hàng</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {cartItems.length} khóa học trong giỏ hàng
        </p>
      </div>

      {checkedOut && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            Thanh toán thành công! Bạn có thể bắt đầu học các khóa đã đăng ký.
          </span>
          <Link to="/my-courses" className="shrink-0 font-semibold underline">
            Đến Khóa học của tôi
          </Link>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-zinc-300" />
          <p className="mt-3 text-base font-semibold text-zinc-900">
            Giỏ hàng của bạn đang trống
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Hãy chọn thêm khóa học phù hợp để bắt đầu lộ trình học tập.
          </p>
          <Link
            to="/courses"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <span>Khám phá khóa học</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
          {/* Cột trái: Danh sách khóa học trong giỏ */}
          <div className="space-y-4 lg:col-span-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 shadow-sm">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={handleToggleAll}
                className="h-4 w-4 rounded border-zinc-300 accent-blue-900"
              />
              <span>
                Chọn tất cả ({selectedItems.length}/{cartItems.length} khóa học)
              </span>
            </label>

            {cartItems.map((course) => {
              const isSelected = selectedIds.includes(course.id);

              return (
                <div
                  key={course.id}
                  className={`flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-sm transition sm:flex-row sm:items-center sm:justify-between ${
                    isSelected ? 'border-blue-900/40' : 'border-zinc-200'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex w-full items-center gap-3 sm:w-auto sm:shrink-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleItem(course.id)}
                        aria-label={`Chọn ${course.title}`}
                        className="h-4 w-4 shrink-0 cursor-pointer rounded border-zinc-300 accent-blue-900"
                      />

                      <Link
                        to={`/courses/${course.id}`}
                        className="block flex-1 shrink-0 sm:w-40 sm:flex-none"
                      >
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="h-32 w-full rounded-lg object-cover sm:h-24 sm:w-40"
                        />
                      </Link>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="inline-block rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                        {course.category}
                      </span>
                      <Link
                        to={`/courses/${course.id}`}
                        className="block text-sm font-bold text-zinc-900 hover:text-blue-900"
                      >
                        {course.title}
                      </Link>
                      <p className="text-xs text-zinc-500">Giảng viên: {course.instructor}</p>
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span className="flex items-center gap-1 font-semibold text-zinc-800">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {course.rating}
                        </span>
                        <span>•</span>
                        <span>{course.duration}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 border-t border-zinc-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <span className="text-base font-bold text-zinc-900">
                      {course.price === 0 ? 'Miễn phí' : formatVND(course.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(course.id)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cột phải: Tóm tắt thanh toán */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="border-b border-zinc-100 pb-3 text-base font-bold text-zinc-900">
              Tổng cộng
            </h2>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-zinc-600">
                <span>Đã chọn</span>
                <span>{selectedItems.length} khóa học</span>
              </div>
              <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                <span className="font-semibold text-zinc-900">Thành tiền</span>
                <span className="text-2xl font-bold text-blue-900">
                  {formatVND(totalPrice)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={selectedItems.length === 0}
              className="mt-5 w-full cursor-pointer rounded-lg bg-blue-900 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Thanh toán ({selectedItems.length})
            </button>

            <Link
              to="/courses"
              className="mt-3 block text-center text-xs font-semibold text-zinc-600 hover:text-blue-900 hover:underline"
            >
              Tiếp tục xem khóa học
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
