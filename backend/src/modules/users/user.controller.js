import * as userService from './user.service.js'

export const me = async (req, res, next) => {
    try {
        const user = await userService.me(req.userId);
        return res.json({status: 'success', data: user})
    } catch (error) {
        next(error)        
    }
};

export const updateMe = async (req, res, next) => {
    try {
        const user = await userService.updateMe(req.userId, req.body)
        return res.json({status: 'success', message: 'Thay đổi thông tin user thành công', data: user})
    } catch (error) {
        return next(error)
    }
};

export const updatePassword = async (req, res, next) => {
    try {
        const { currentPassword, password, confirmPassword } = req.body;
        if (password !== confirmPassword) {
            return res.status(400).json({ status: 'fail', message: 'Mật khẩu xác nhận không khớp.' });
        }
        const user = await userService.updatePassword(req.userId, currentPassword, password);
        return res.json({ status: 'success', message: 'Thay đổi mật khẩu thành công', data: user });
    }   catch (error) { 
        return next(error);
    }
};

export const getPublicProfile = async (req, res, next) => {
    const userId = Number(req.params.userId);
    if (!Number.isSafeInteger(userId) || userId < 1) {
        return res.status(400).json({ status: 'fail', message: 'ID người dùng không hợp lệ.' });
    }
    try {
        const data = await userService.getPublicProfile(userId);
        return res.json({ status: 'success', data });
    } catch (error) {
        return next(error);
    }
};
