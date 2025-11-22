import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET;
// fallback giúp dev local, nhưng khi lên prod PHẢI set JWT_SECRET
const JWT_SECRET = SECRET && SECRET.trim().length > 0 ? SECRET : 'dev-only-change-me';

// Ký token cho ADMIN/STAFF (khu vực quản trị)
// payload kỳ vọng bởi adminAuth.js: { sub, role, perms, aud: 'admin' }
export function signAdminToken({ sub, role, perms = [], expiresIn = '2h' } = {}) {
    if (!sub) throw new Error('signAdminToken: "sub" (account id) is required');
    return jwt.sign({ sub, role, perms, aud: 'admin' }, JWT_SECRET, { expiresIn });
}

// Ký token cho CUSTOMER (khu vực khách hàng / shop)
// payload: { sub, aud: 'customer' }
export function signCustomerToken({ sub, expiresIn = '7d' } = {}) {
    if (!sub) throw new Error('signCustomerToken: "sub" (customer id) is required');
    return jwt.sign({ sub, aud: 'customer' }, JWT_SECRET, { expiresIn });
}

// Verify token chung (dùng cho middleware)
// Có thể cấu hình clockTolerance vài giây nếu server lệch giờ
export function verifyToken(token, opts = {}) {
    const { clockTolerance = 5 } = opts;
    return jwt.verify(token, JWT_SECRET, { clockTolerance });
}

// (Tuỳ chọn) Giải tiện ích: thử verify, lỗi thì trả null
export function tryVerify(token, opts) {
    try {
        return verifyToken(token, opts);
    } catch {
        return null;
    }
}
