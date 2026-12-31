import nodemailer from 'nodemailer';
import 'dotenv/config';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendResetOtpEmail = async (toEmail, otp) => {
  await transporter.sendMail({
    from: `"EduVerse" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Mã OTP đặt lại mật khẩu - EduVerse',
    text: `Mã OTP đặt lại mật khẩu của bạn là: ${otp}. Mã có hiệu lực trong 10 phút.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #1e3a8a;">EduVerse</h2>
        <p style="margin: 0 0 16px; color: #27272a; font-size: 14px;">
          Bạn đã yêu cầu đặt lại mật khẩu. Đây là mã xác nhận OTP của bạn:
        </p>
        <div style="margin: 0 0 16px; padding: 14px; text-align: center; background: #eff6ff; border-radius: 8px; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1e3a8a;">
          ${otp}
        </div>
        <p style="margin: 0 0 8px; color: #52525b; font-size: 13px;">
          Mã có hiệu lực trong <strong>10 phút</strong>. Tuyệt đối không chia sẻ mã này cho bất kỳ ai.
        </p>
        <p style="margin: 0; color: #71717a; font-size: 12px;">
          Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.
        </p>
      </div>
    `,
  });
};
