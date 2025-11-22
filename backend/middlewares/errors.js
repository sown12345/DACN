// Lỗi tùy chỉnh có status code
export class ApiError extends Error {
    constructor(status = 500, message = 'Internal Server Error', details = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        if (details) this.details = details;
        Error.captureStackTrace?.(this, this.constructor);
    }
}

// 404 fallback
export function notFound(_req, _res, next) {
    next(new ApiError(404, 'Not Found'));
}

// Handler tổng: chuẩn hóa lỗi Prisma / validate / mặc định
export function errorHandler(err, _req, res, _next) {
    // Nếu là ApiError do mình ném ra
    if (err instanceof ApiError) {
        return res.status(err.status).json({
            message: err.message,
            ...(err.details ? { details: err.details } : {}),
        });
    }

    // Lỗi Prisma (không cần import Prisma, dựa theo code dạng 'P2002', 'P2025', ...)
    if (typeof err?.code === 'string' && err.code.startsWith('P')) {
        switch (err.code) {
            case 'P2002':
                return res.status(409).json({ message: 'Resource already exists (unique constraint)' });
            case 'P2025':
                return res.status(404).json({ message: 'Resource not found' });
            default:
                return res.status(400).json({ message: `Database error (${err.code})` });
        }
    }

    // Lỗi from express-validator
    if (typeof err?.array === 'function') {
        const issues = err.array();
        return res.status(422).json({ message: 'Validation failed', errors: issues });
    }

    // Fallback
    console.error('[errorHandler]', err);
    return res.status(500).json({ message: 'Internal Server Error' });
}