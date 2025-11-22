import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
    const hdr = req.headers.authorization || '';
    const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        req.userId = payload.sub || payload.userId || payload.id;
        next();
    } catch {
        res.status(401).json({ message: 'Unauthorized' });
    }
}

export function optionalAuth(req, _res, next) {
    const hdr = req.headers.authorization || '';
    const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
    if (token) {
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');
            req.userId = payload.sub || payload.userId || payload.id;
        } catch { }
    }
    next();
}
