import * as authRepository from "./auth.repository.js";
import { AppError } from "../../utils/appError.util.js";
import bycrypt from "bcrypt";
import { signAccessToken } from "../../utils/jwt.util.js";
import crypto from "crypto";
import { sendResetOtpEmail } from "../../utils/mail.util.js";
import "dotenv/config";

// Xử lý nghiệp vụ đăng ký tài khoản.
export const signup = async ({ email, password, fullName }) => {
  const existing = await authRepository.findUserByEmail(email);

  if (existing) {
    throw new AppError("Email đã được sử dụng", 409);
  }

  const hashedPassword = await bycrypt.hash(password, 10);
  try {
    const userId = await authRepository.createUser({
      email,
      password: hashedPassword,
      fullName,
    });

    return { userId, email, fullName };
  } catch (error) {
    // Hai request có thể cùng vượt qua bước kiểm tra email; DB sẽ chặn bản ghi trùng.
    if (error.code === 'ER_DUP_ENTRY') {
      throw new AppError("Email đã được sử dụng", 409);
    }
    throw error;
  }
};

// Xử lý nghiệp vụ đăng nhập.
export const signin = async ({ email, password }) => {
  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw new AppError("Email hoặc mật khẩu không đúng", 400);
  }

  const isMatch = await bycrypt.compare(password, user.password);

  if (!isMatch) {
    throw new AppError("Email hoặc mật khẩu không đúng", 400);
  }

  const accessToken = signAccessToken(user.id);

  const refreshToken = crypto.randomBytes(48).toString('hex');

  await authRepository.saveSession(user.id, refreshToken);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
    },
  };
};

// Xử lý nghiệp vụ cấp lại Access Token.
export const refresh = async (refreshToken) => {
  const session = await authRepository.findSessionByToken(refreshToken);

  if (!session) {
    throw new AppError("Refresh token không hợp lệ hoặc đã hết hạn", 400);
  }

  const accessToken = signAccessToken(session.user_id);

  return { accessToken };
};

// Xử lý nghiệp vụ đăng xuất.
export const logout = async (refreshToken) => {
  // Không có cookie thì xem như đã đăng xuất, tránh truyền undefined xuống MySQL.
  if (typeof refreshToken !== 'string' || !refreshToken) {
    return;
  }

  // Session đã bị xóa vẫn xem là thành công để có thể đăng xuất nhiều lần.
  // Lỗi kết nối hoặc truy vấn DB vẫn được chuyển lên controller.
  await authRepository.deleteSession(refreshToken);
};

// Gửi mã OTP đặt lại mật khẩu qua email.
export const forgotPassword = async (email) => {
  // Kiểm tra email có tồn tại trong bảng users hay không.
  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    // Trả về bình thường để tránh người lạ dò email đã đăng ký.
    return;
  }

  // Sinh ngẫu nhiên mã OTP gồm 6 chữ số (từ 100000 đến 999999).
  const otp = crypto.randomInt(100000, 1000000).toString();
  // Mã hóa OTP trước khi lưu DB (không lưu mã gốc dạng chữ thường).
  const otpHash = await bycrypt.hash(otp, 10);

  // Xóa OTP cũ (nếu có) để mỗi email chỉ còn 1 mã mới nhất.
  await authRepository.deleteResetOtpByEmail(email);
  // Lưu OTP mới kèm hạn sử dụng 10 phút.
  await authRepository.saveResetOtp(email, otpHash);
  // Gửi mã OTP gốc qua Gmail cho người dùng.
  await sendResetOtpEmail(email, otp);
};

// Xác thực OTP và đặt lại mật khẩu mới.
export const resetPassword = async ({ email, otp, password }) => {
  // Tìm bản ghi OTP mới nhất của email còn hạn sử dụng.
  const record = await authRepository.findValidResetOtpByEmail(email);
  if (!record) {
    throw new AppError("Mã OTP không hợp lệ hoặc đã hết hạn", 400);
  }

  // So sánh mã OTP người dùng nhập với mã đã hash trong DB.
  const isMatch = await bycrypt.compare(otp, record.otp_hash);
  if (!isMatch) {
    throw new AppError("Mã OTP không chính xác", 400);
  }

  // Hash mật khẩu mới rồi cập nhật vào bảng users.
  const hashedPassword = await bycrypt.hash(password, 10);
  await authRepository.updatePasswordByEmail(email, hashedPassword);
  // Xóa OTP đã dùng để không thể dùng lại lần nữa.
  await authRepository.deleteResetOtpByEmail(email);
};