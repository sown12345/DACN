import { body } from 'express-validator';

export const registerSchema = [
    body('fullName').optional().isString().isLength({ max: 120 }).trim().escape(),
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 8, max: 64 }),
];

export const loginSchema = [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().isLength({ min: 8, max: 64 }),
];

export const otpRequestSchema = [
    body('email').isEmail().normalizeEmail(),
];

export const otpVerifySchema = [
    body('email').isEmail().normalizeEmail(),
    body('code').isInt({ min: 100000, max: 999999 }).toInt(),
];
