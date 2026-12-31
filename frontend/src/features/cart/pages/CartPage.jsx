import { useContext, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShoppingCart, Star, Trash2, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { AuthContext } from '../../../contexts/AuthContext.jsx';
import { DEMO_BALANCE, formatVND } from '../../../data/mockData.js';
import {
  checkoutCart,
  getCartItems,
  removeCartItem,
} from '../services/services.service.js';
import ErrorPage from '../../../pages/ErrorPage.jsx';

// Component trang giỏ hàng: kiểm tra đăng nhập trước khi hiển thị nội dung.
const CartPage = () => {
  // Access token của người dùng hiện tại lấy từ AuthContext.
  const { accessToken } = useContext(AuthContext);
  if (!accessToken) return <Navigate to="/signin" replace />;
  return <CartContent key={accessToken} />;
};

// Nội dung chính của trang giỏ hàng sau khi người dùng đã đăng nhập.
const CartContent = () => {
  // Hàm điều hướng trang khi gặp lỗi xác thực (401).
  const navigate = useNavigate();
  // Danh sách khóa học trong giỏ (null = đang tải dữ liệu từ API).
  const [cartItems, setCartItems] = useState(null);
  // Mảng ID các khóa học đang được tick chọn để thanh toán.
  const [selectedIds, setSelectedIds] = useState([]);
  // Thông báo lỗi khi tải danh sách giỏ hàng ban đầu thất bại.
  const [loadError, setLoadError] = useState(null);
  // Bộ đếm tải lại giỏ hàng khi người dùng nhấn Thử lại.
  const [reloadCount, setReloadCount] = useState(0);
  // Thông báo lỗi khi thao tác xóa hoặc thanh toán thất bại.
  const [actionError, setActionError] = useState('');
  // ID khóa học đang được gửi request xóa (dùng để khóa nút Xóa tương ứng).
  const [removingId, setRemovingId] = useState(null);
  // Cờ đánh dấu đang gửi request thanh toán lên server.
  const [checkingOut, setCheckingOut] = useState(false);
  // Cờ mở hộp thoại xác nhận trước khi thanh toán.
  const [openConfirm, setOpenConfirm] = useState(false);
  // Cờ đánh dấu vừa thanh toán thành công để hiển thị banner thông báo.
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    let active = true;

    // Tải danh sách khóa học trong giỏ hàng từ API và mặc định chọn tất cả.
    const loadCart = async () => {
      try {
        const items = await getCartItems();
        if (active) {
          setCartItems(items);
          setSelectedIds(items.map((item) => item.id));
        }
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 401) {
          navigate('/signin', { replace: true });
        } else {
          setLoadError(err);
        }
      }
    }

    loadCart();
    return () => { active = false; };
  }, [navigate, reloadCount]);

  if (loadError) {
    return (
      <ErrorPage
        error={loadError}
        title="Không thể tải giỏ hàng"
        onRetry={() => {
          setLoadError(null);
          setReloadCount((count) => count + 1);
        }}
      />
    );
  }

  if (cartItems === null) {
    return (
      <section className="mx-auto max-w-6xl space-y-4">
        <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Giỏ hàng</h1>
        <p role="status" className="text-sm text-zinc-500">
          Đang tải giỏ hàng…
        </p>
      </section>
    );
  }

  // Danh sách các khóa học đang được chọn trong giỏ.
  const selectedItems = cartItems.filter((item) => selectedIds.includes(item.id));
  // Tổng tiền của các khóa học đang được chọn.
  const totalPrice = selectedItems.reduce((sum, item) => sum + item.price, 0);
  // Kiểm tra tất cả khóa học trong giỏ có đang được chọn hết hay không.
  const allSelected =
    cartItems.length > 0 && selectedItems.length === cartItems.length;

  // Bật hoặc tắt chọn một khóa học theo courseId.
  const handleToggleItem = (courseId) => {
    setCheckedOut(false);
    setActionError('');
    setSelectedIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  // Chọn tất cả hoặc bỏ chọn tất cả khóa học trong giỏ.
  const handleToggleAll = () => {
    setCheckedOut(false);
    setActionError('');
    setSelectedIds(allSelected ? [] : cartItems.map((item) => item.id));
  };

  function handleActionError(err, fallback, conflictMessage) {
    if (err.response?.status === 401) {
      toast.warning('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      navigate('/signin', { replace: true });
      return;
    }
    const conflict = err.response?.status === 409 && conflictMessage;
    const message = err.response?.data?.message || conflict || fallback;
    setActionError(message);
    if (conflict) toast.warning(message);
    else toast.error(message);
  }

  // Gọi API xóa một khóa học khỏi giỏ hàng và cập nhật lại state.
  const handleRemoveItem = async (courseId) => {
    if (removingId !== null || checkingOut) return;
    setCheckedOut(false);
    setActionError('');
    setRemovingId(courseId);

    try {
      await removeCartItem(courseId);
      setCartItems((prev) => prev.filter((item) => item.id !== courseId));
      setSelectedIds((prev) => prev.filter((id) => id !== courseId));
      toast.success('Đã xóa khóa học khỏi giỏ hàng.');
    } catch (err) {
      handleActionError(err, 'Không thể xóa khóa học khỏi giỏ hàng.');
    } finally {
      setRemovingId(null);
    }
  };

  // Mở hộp thoại xác nhận trước khi thanh toán.
  const handleOpenCheckoutConfirm = () => {
    if (checkingOut) return;
    if (selectedItems.length === 0) {
      toast.warning('Vui lòng chọn ít nhất một khóa học để thanh toán.');
      return;
    }
    setOpenConfirm(true);
  };

  // Đóng hộp thoại xác nhận thanh toán.
  const handleCloseCheckoutConfirm = () => {
    if (checkingOut) return;
    setOpenConfirm(false);
  };

  // Gọi API thanh toán cho các khóa học đã chọn và loại bỏ chúng khỏi danh sách hiển thị.
  const handleCheckout = async () => {
    if (checkingOut) return;
    if (selectedItems.length === 0) {
      setOpenConfirm(false);
      toast.warning('Vui lòng chọn ít nhất một khóa học để thanh toán.');
      return;
    }
    setCheckedOut(false);
    setActionError('');
    setCheckingOut(true);

    // Mảng ID các khóa học gửi lên API thanh toán.
    const paidIds = selectedItems.map((item) => item.id);
    try {
      await checkoutCart(paidIds);
      setOpenConfirm(false);
      setCheckedOut(true);
      setCartItems((prev) => prev.filter((item) => !paidIds.includes(item.id)));
      setSelectedIds([]);
      toast.success('Thanh toán thành công!');
    } catch (err) {
      setOpenConfirm(false);
      handleActionError(err, 'Thanh toán thất bại. Vui lòng thử lại.', 'Bạn đã đăng ký ít nhất một khóa học được chọn.');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">Giỏ hàng</h1>
        <p className="mt-1 text-sm text-zinc-500">
          {cartItems.length} khóa học trong giỏ hàng
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          {actionError}
        </div>
      )}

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
              const isRemoving = removingId === course.id;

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
                        className="block h-32 flex-1 shrink-0 overflow-hidden rounded-lg bg-blue-900 sm:h-24 sm:w-40 sm:flex-none"
                      >
                        {course.thumbnail && (
                          <img
                            src={course.thumbnail}
                            alt={course.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </Link>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      {course.category && (
                        <span className="inline-block rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                          {course.category}
                        </span>
                      )}
                      <Link
                        to={`/courses/${course.id}`}
                        className="block text-sm font-bold text-zinc-900 hover:text-blue-900"
                      >
                        {course.title}
                      </Link>
                      {course.instructor && (
                        <p className="text-xs text-zinc-500">
                          Giảng viên: {course.instructor}
                        </p>
                      )}
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span className="flex items-center gap-1 font-semibold text-zinc-800">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {course.rating !== null ? course.rating : 'Chưa có đánh giá'}
                        </span>
                        {course.duration && (
                          <>
                            <span>•</span>
                            <span>{course.duration}</span>
                          </>
                        )}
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
                      disabled={isRemoving || checkingOut}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {isRemoving ? 'Đang xóa…' : 'Xóa'}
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

              <div className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs">
                <div className="flex items-center justify-between text-zinc-600">
                  <span className="flex items-center gap-1.5">
                    <Wallet className="h-3.5 w-3.5 text-blue-900" />
                    <span>Số dư hiện tại</span>
                  </span>
                  <span className="font-semibold text-zinc-900">
                    {formatVND(DEMO_BALANCE)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-zinc-200 pt-2">
                  <span className="text-zinc-600">Còn lại sau thanh toán</span>
                  <span
                    className={`font-bold ${
                      DEMO_BALANCE < totalPrice ? 'text-red-600' : 'text-emerald-700'
                    }`}
                  >
                    {formatVND(DEMO_BALANCE - totalPrice)}
                  </span>
                </div>
                {DEMO_BALANCE < totalPrice && (
                  <p className="text-[11px] font-medium text-red-600">
                    Số dư không đủ cho đơn hàng này (minh họa).
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenCheckoutConfirm}
              disabled={selectedItems.length === 0 || checkingOut}
              className="mt-5 w-full cursor-pointer rounded-lg bg-blue-900 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {checkingOut
                ? 'Đang thanh toán…'
                : `Thanh toán (${selectedItems.length})`}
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

      {openConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={handleCloseCheckoutConfirm}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="text-base font-bold text-zinc-900">
              Xác nhận thanh toán
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              Bạn có chắc chắn muốn thanh toán{' '}
              <strong className="text-zinc-900">{selectedItems.length} khóa học</strong>{' '}
              với tổng tiền{' '}
              <strong className="text-blue-900">{formatVND(totalPrice)}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCloseCheckoutConfirm}
                disabled={checkingOut}
                className="cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={checkingOut}
                className="cursor-pointer rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {checkingOut ? 'Đang thanh toán…' : 'Xác nhận thanh toán'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default CartPage;
