import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buyCourse } from '../services/enrollment.service.js';

const BuyCourseButton = ({ courseId, className }) => {
  const navigate = useNavigate();
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');

  const handleBuy = async (event) => {
    event.stopPropagation();
    if (buying) return;

    setBuying(true);
    setError('');

    try {
      await buyCourse(courseId);
      navigate('/my-courses');
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/signin');
      } else {
        setError('Chưa thể mua khóa học. Vui lòng thử lại.');
      }
    } finally {
      setBuying(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={handleBuy}
        disabled={buying}
      >
        {buying ? 'Đang mua…' : 'Mua ngay'}
      </button>
      {error && <span role="alert" className="text-xs text-red-600">{error}</span>}
    </>
  );
};

export default BuyCourseButton;