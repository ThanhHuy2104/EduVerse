import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import AuthFormCard from "../components/AuthFormCard.jsx";
import AuthInput from "../components/AuthInput.jsx";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

const SignInPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { SignIn } = useAuth();
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!email.trim() || !password.trim()) {
      const msg = "Vui lòng nhập đầy đủ email và mật khẩu.";
      setError(msg);
      toast.warning(msg);
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const signedUser = await SignIn({
        email: email.trim(),
        password,
      });
      toast.success("Đăng nhập thành công!");
      const nextPage = signedUser.role === 'ADMIN' ? '/admin' : '/';
      navigate(nextPage, { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Không thể đăng nhập tài khoản. Vui lòng thử lại.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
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
};

export default SignInPage;
