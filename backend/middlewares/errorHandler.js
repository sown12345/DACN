// middlewares/errorHandler.js
export function errorHandler(err, req, res, next) {
    const status = err.status || 500;
    const payload = {
        message: err.message || 'Internal Server Error',
    };
    if (process.env.NODE_ENV !== 'production') {
        payload.stack = err.stack;
        payload.details = err.details;
    }
    res.status(status).json(payload);
}
