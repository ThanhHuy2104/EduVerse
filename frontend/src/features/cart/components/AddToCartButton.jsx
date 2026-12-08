import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { addCartItem } from '../services/services.service.js';

const AddToCartButton = ({ courseId, className, children }) => {
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const handleAdd = async (event) => {
    event.stopPropagation();
    if (adding) return;

    setAdding(true);
    try {
      await addCartItem(courseId);
      toast.success('Đã thêm khóa học vào giỏ hàng.');
    } catch (err) {
      if (err.response?.status === 401) {
        toast.warning('Vui lòng đăng nhập để thêm vào giỏ hàng.');
        navigate('/signin');
      } else if (err.response?.status === 409) {
        toast.warning(err.response?.data?.message || 'Khóa học đã có trong giỏ hàng.');
      } else {
        toast.error(err.response?.data?.message || 'Không thể thêm vào giỏ hàng.');
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <button type="button" className={className} onClick={handleAdd} disabled={adding}>
      {children}
      {adding ? 'Đang thêm…' : 'Thêm vào giỏ hàng'}
    </button>
  );
};

export default AddToCartButton;
