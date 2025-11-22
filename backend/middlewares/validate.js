import { validationResult } from 'express-validator';
export function validate(schema) {
    return [
        ...schema,
        (req, _res, next) => {
            const rs = validationResult(req);
            if (!rs.isEmpty()) {
                const err = new Error('Validation failed');
                err.status = 422;
                err.array = rs.array.bind(rs);
                return next(err);
            }
            // Lưu dữ liệu hợp lệ lại để controllers ưu tiên dùng
            req.validated = { body: req.body, params: req.params, query: req.query };
            next();
        },
    ];
}
