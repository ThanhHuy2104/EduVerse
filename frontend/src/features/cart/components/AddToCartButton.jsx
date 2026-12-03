import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addCartItem } from '../services/services.service.js';

const AddToCartButton = ({ courseId, className, children }) => {
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  const handleAdd = async (event) => {
    event.stopPropagation();
    if (adding) return;

    setAdding(true);
    setMessage('');
    try {
      await addCartItem(courseId);
      setMessage('Đã thêm vào giỏ hàng.');
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/signin');
      } else {
        setMessage(err.response?.data?.message || 'Không thể thêm vào giỏ hàng.');
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div>
      <button type="button" className={className} onClick={handleAdd} disabled={adding}>
        {children}
        {adding ? 'Đang thêm…' : 'Thêm vào giỏ hàng'}
      </button>
      {message && <p role="status" className="mt-1 text-xs text-zinc-700">{message}</p>}
    </div>
  );
};

export default AddToCartButton;
