import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { buyCourse } from '../services/enrollment.service.js';

const BuyCourseButton = ({ courseId, className }) => {
  const navigate = useNavigate();
  const [buying, setBuying] = useState(false);

  const handleBuy = async (event) => {
    event.stopPropagation();
    if (buying) return;

    setBuying(true);

    try {
      await buyCourse(courseId);
      toast.success('Mua khóa học thành công!');
      navigate('/my-courses');
    } catch (err) {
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
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleBuy}
      disabled={buying}
    >
      {buying ? 'Đang mua…' : 'Mua ngay'}
    </button>
  );
};

export default BuyCourseButton;