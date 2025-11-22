import * as service from '../../services/client/auth.service.js';
import { catchAsync } from '../../helpers/catchAsync.js';

// Ưu tiên dữ liệu đã validate từ req.validated.body; fallback về req.body nếu cần
const getBody = (req) => (req.validated?.body ?? req.body);

export const register = catchAsync(async (req, res) => {
    const payload = getBody(req);
    const result = await service.register(payload);
    res.status(201).json(result);
});

export const login = catchAsync(async (req, res) => {
    const payload = getBody(req);
    const result = await service.login(payload);
    res.json(result); // 200
});

export const logout = catchAsync(async (req, res) => {
    await service.logout(req);
    res.status(204).end();
});

export const requestOtp = catchAsync(async (req, res) => {
    const { email } = getBody(req);
    const result = await service.requestOtp(email);
    res.json(result);
});

export const verifyOtp = catchAsync(async (req, res) => {
    const payload = getBody(req); // { email, code }
    const result = await service.verifyOtp(payload);
    res.json(result);
});
