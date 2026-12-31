import { useState } from "react";
import { KeyRound, Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import AuthFormCard from "../components/AuthFormCard.jsx";
import AuthInput from "../components/AuthInput.jsx";
import { forgotPassword, resetPassword } from "../services/auth.service.js";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSendCode = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!email.trim()) {
      toast.warning("Vui lòng nhập email đăng ký tài khoản.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await forgotPassword(email.trim());
      toast.success(res.message || "Nếu email tồn tại, mã OTP đã được gửi đến hộp thư của bạn.");
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể gửi mã OTP. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!otp.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      toast.warning("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      toast.warning("Mã OTP phải gồm đúng 6 chữ số.");
      return;
    }
    if (newPassword.trim().length < 6) {
      toast.warning("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      toast.warning("Mật khẩu xác nhận không khớp.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        password: newPassword.trim(),
        confirmPassword: confirmPassword.trim(),
      });
      toast.success(res.message || "Đặt lại mật khẩu thành công!");
      navigate("/signin");
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể đặt lại mật khẩu. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormCard
      title="Quên mật khẩu"
      subtitle={
        step === 1
          ? "Nhập email đã đăng ký để nhận mã đặt lại mật khẩu"
          : `Nhập mã xác nhận đã gửi tới ${email.trim()} và mật khẩu mới`
      }
      submitLabel={
        submitting
          ? "Đang xử lý…"
          : step === 1
            ? "Gửi mã xác nhận"
            : "Đặt lại mật khẩu"
      }
      onSubmit={step === 1 ? handleSendCode : handleResetPassword}
      footerText="Nhớ mật khẩu rồi?"
      footerLinkText="Quay lại đăng nhập"
      footerLinkTo="/signin"
    >
      {step === 1 ? (
        <AuthInput
          id="forgot-email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="example@email.com"
          icon={Mail}
          autoComplete="email"
        />
      ) : (
        <>
          <AuthInput
            id="forgot-otp"
            label="Mã xác nhận OTP"
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Nhập mã 6 số"
            icon={KeyRound}
          />
          <AuthInput
            id="forgot-new-password"
            label="Mật khẩu mới"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Tối thiểu 6 ký tự"
            icon={Lock}
            autoComplete="new-password"
          />
          <AuthInput
            id="forgot-confirm-password"
            label="Xác nhận mật khẩu mới"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Nhập lại mật khẩu mới"
            icon={Lock}
            autoComplete="new-password"
          />
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="cursor-pointer font-semibold text-blue-900 hover:underline"
            >
              ← Đổi email khác
            </button>
            <button
              type="button"
              onClick={handleSendCode}
              disabled={submitting}
              className="cursor-pointer font-semibold text-zinc-600 hover:text-blue-900 disabled:opacity-50"
            >
              Gửi lại mã
            </button>
          </div>
        </>
      )}
    </AuthFormCard>
  );
};

export default ForgotPasswordPage;
