import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import AuthFormCard from '../components/AuthFormCard.jsx';
import AuthInput from '../components/AuthInput.jsx';
import { signup } from '../services/auth.service.js';

const SignUpPage = () => {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Vui lòng nhập đầy đủ họ tên, email và mật khẩu.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await signup({ fullName: fullName.trim(), email: email.trim(), password });
      navigate('/signin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể đăng ký tài khoản. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormCard
      title="Đăng ký tài khoản"
      subtitle="Tạo tài khoản mới để bắt đầu học tập cùng EduVerse"
      submitLabel={submitting ? 'Đang đăng ký…' : 'Đăng ký'}
      submitDisabled={submitting}
      error={error}
      onSubmit={handleSubmit}
      footerText="Đã có tài khoản?"
      footerLinkText="Đăng nhập"
      footerLinkTo="/signin"
    >
      <AuthInput
        id="signup-fullname"
        label="Họ tên"
        type="text"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        placeholder="Nguyễn Văn A"
        icon={User}
        autoComplete="name"
      />
      <AuthInput
        id="signup-email"
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="example@email.com"
        icon={Mail}
        autoComplete="email"
      />
      <AuthInput
        id="signup-password"
        label="Mật khẩu"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Nhập mật khẩu"
        icon={Lock}
        autoComplete="new-password"
      />
      <AuthInput
        id="signup-confirm-password"
        label="Xác nhận mật khẩu"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Nhập lại mật khẩu"
        icon={Lock}
        autoComplete="new-password"
      />
    </AuthFormCard>
  );
};

export default SignUpPage;
