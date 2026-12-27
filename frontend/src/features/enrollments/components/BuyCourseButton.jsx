import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { buyCourse } from '../services/enrollment.service.js';

const BuyCourseButton = ({ courseId, className }) => {
  const navigate = useNavigate();
  const [buying, setBuying] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);

  const handleOpenConfirm = (event) => {
    event.stopPropagation();
    if (buying) return;
    setOpenConfirm(true);
  };

  const handleCloseConfirm = (event) => {
    event.stopPropagation();
    if (buying) return;
    setOpenConfirm(false);
  };

  const handleBuy = async (event) => {
    event.stopPropagation();
    if (buying) return;

    setBuying(true);

    try {
      await buyCourse(courseId);
      setOpenConfirm(false);
      toast.success('Mua khóa học thành công!');
      navigate('/my-courses');
    } catch (err) {
      setOpenConfirm(false);
      if (err.response?.status === 401) {
        toast.warning('Vui lòng đăng nhập để mua khóa học.');
        navigate('/signin');
      } else if (err.response?.status === 409) {
        toast.warning(err.response?.data?.message || 'Bạn đã sở hữu khóa học này.');
      } else {
        toast.error(err.response?.data?.message || 'Chưa thể mua khóa học. Vui lòng thử lại.');
      }
    } finally {
      setBuying(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={handleOpenConfirm}
        disabled={buying}
      >
        {buying ? 'Đang mua…' : 'Mua ngay'}
      </button>

      {openConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={handleCloseConfirm}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="text-base font-bold text-zinc-900">
              Xác nhận mua khóa học
            </h3>
            <p className="mt-2 text-sm text-zinc-600">
              Bạn có chắc chắn muốn mua khóa học này không?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCloseConfirm}
                disabled={buying}
                className="cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleBuy}
                disabled={buying}
                className="cursor-pointer rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {buying ? 'Đang mua…' : 'Xác nhận mua'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BuyCourseButton;