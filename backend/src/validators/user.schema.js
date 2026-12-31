import { z } from 'zod';

export const updateUserSchema = z.object({
    fullName: z.string().trim().min(1, 'Họ tên không được để trống').max(100).optional(),
    phone: z.string().trim().regex(/^(?:(?:\d{9,10}|\+84[1-9]\d{8}))?$/, 'Phone number is invalid').optional(),
    nickName: z.string().trim().max(100).optional(),
});

export const updatePasswordSchema = z.object({
    currentPassword: z.string().trim().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    password: z.string().trim().min(6, 'Mật khẩu phải có ít nhất 6 ký tự').max(128),
    confirmPassword: z.string().trim().min(1, 'Vui lòng xác nhận mật khẩu'),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp.',
    path: ['confirmPassword'],
});
