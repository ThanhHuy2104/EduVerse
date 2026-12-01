import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Lock, Mail } from 'lucide-react';
import AuthFormCard from '../components/AuthFormCard.jsx';
import AuthInput from '../components/AuthInput.jsx';

export default function SignInPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    setError('');
    try {
      await axios.post('/api/auth/signin', { email: email.trim(), password });
      navigate(/^\/lessons\/\d+$/.test(state?.from) ? state.from : '/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể đăng nhập. Vui lòng thử lại.');
    }
  };

  return (
    <AuthFormCard
      title="Đăng nhập"
      subtitle="Chào mừng bạn quay trở lại với EduVerse"
      submitLabel="Đăng nhập"
      error={error}
      onSubmit={handleSubmit}
      footerText="Chưa có tài khoản?"
      footerLinkText="Đăng ký ngay"
      footerLinkTo="/signup"
    >
      <AuthInput
        id="signin-email"
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="example@email.com"
        icon={Mail}
        autoComplete="email"
      />
      <AuthInput
        id="signin-password"
        label="Mật khẩu"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Nhập mật khẩu"
        icon={Lock}
        autoComplete="current-password"
      />
    </AuthFormCard>
  );
}
