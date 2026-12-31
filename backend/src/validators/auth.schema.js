import { z } from "zod";


export const signUpSchema = z.object({
    email: z.string().trim().pipe(z.email("Email không hợp lệ")),
    password: z.string().min(8, "Bắt buộc nhập mật khẩu ít nhất 8 ký tự"),
    fullName: z.string().trim().min(1, "Bắt buộc nhập họ tên"),
})

export const signInSchema = z.object({
    email: z.string().trim().pipe(z.email("Email không hợp lệ")),
    password: z.string().min(6, "Bắt buộc nhập mật khẩu ít nhất 6 ký tự"),
})

export const forgotPasswordSchema = z.object({
    email: z.string().trim().pipe(z.email("Email không hợp lệ")),
})

export const resetPasswordSchema = z.object({
    email: z.string().trim().pipe(z.email("Email không hợp lệ")),
    otp: z.string().trim().regex(/^\d{6}$/, "Mã OTP phải gồm đúng 6 chữ số"),
    password: z.string().trim().min(6, "Mật khẩu mới phải có ít nhất 6 ký tự").max(128),
    confirmPassword: z.string().trim().min(1, "Vui lòng xác nhận mật khẩu mới"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp.",
    path: ["confirmPassword"],
})
