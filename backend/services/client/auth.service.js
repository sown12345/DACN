import { prisma } from '../../configs/prisma.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { ApiError } from '../../middlewares/errors.js';

const ROUNDS = Number(process.env.BCRYPT_ROUNDS || 10);
const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const JWT_ISS = process.env.JWT_ISS || 'dacn';
const JWT_AUD = process.env.JWT_AUD || 'dacn-client';

const normEmail = (e) => (e || '').trim().toLowerCase();

export async function register(payload) {
    const fullName = payload.fullName?.trim();
    const email = normEmail(payload.email);
    const password = String(payload.password || '');
    const gender = payload.gender || 'OTHER';

    const exists = await prisma.customer.findUnique({ where: { email } });
    if (exists) throw new ApiError(409, 'Email already registered');

    const hash = await bcrypt.hash(password, ROUNDS);
    const customer = await prisma.customer.create({
        data: {
            fullName,
            email,
            password: hash,
            gender,
            status: 'ACTIVE',
        },
    });

    return { id: customer.id, email: customer.email, fullName: customer.fullName, gender: customer.gender };
}

export async function login({ email, password }) {
    const user = await prisma.customer.findUnique({ where: { email: normEmail(email) } });
    if (!user || !user.password) throw new ApiError(401, 'Invalid credentials');

    const ok = await bcrypt.compare(String(password || ''), user.password);
    if (!ok) throw new ApiError(401, 'Invalid credentials');

    const token = jwt.sign(
        { sub: String(user.id) },
        JWT_SECRET,
        { expiresIn: '7d', issuer: JWT_ISS, audience: JWT_AUD }
    );

    return { token, user: { id: user.id, email: user.email, fullName: user.fullName } };
}

export async function logout(_req) {
    return true;
}

export async function requestOtp(emailRaw) {
    const email = normEmail(emailRaw);
    const code = Math.floor(100000 + Math.random() * 900000);
    const expireAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.oTP.deleteMany({ where: { email, expireAt: { lt: new Date() } } });
    const otp = await prisma.oTP.create({ data: { email, code, expireAt } });
    return { id: otp.id, email: otp.email, expireAt: otp.expireAt };
}

export async function verifyOtp({ email: emailRaw, code }) {
    const email = normEmail(emailRaw);
    const now = new Date();
    const otp = await prisma.oTP.findFirst({
        where: { email, code: Number(code), expireAt: { gt: now } },
    });
    if (!otp) throw new ApiError(400, 'OTP invalid or expired');

    await prisma.oTP.delete({ where: { id: otp.id } });
    return { ok: true };
}




