// server.js
import 'dotenv/config.js';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import adminRoutes from './routes/admin/index.routes.js';
import clientRoutes from './routes/client/index.routes.js';
import { notFound, errorHandler } from './middlewares/errors.js';
import { prisma } from './configs/prisma.js'; // dùng cho /health và shutdown

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = Number(process.env.PORT || 3000);

// Hỗ trợ BigInt → string khi JSON
app.set('json replacer', (_k, v) => (typeof v === 'bigint' ? v.toString() : v));

// Bảo mật & hiệu năng
app.use(helmet());
app.use(compression());

// CORS: cho phép nhiều origin phổ biến khi dev
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const DEV_ORIGINS = [
    FRONTEND_URL,
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:3000',
    'capacitor://localhost',
    'http://localhost',
    null,
];

app.use(cors({
    origin: (origin, cb) => {
        // Prod: chỉ đúng FRONTEND_URL
        if (NODE_ENV === 'production') {
            return cb(null, origin === FRONTEND_URL ? true : false);
        }
        // Dev: cho danh sách phổ biến + origin null
        if (!origin || DEV_ORIGINS.includes(origin)) return cb(null, true);
        return cb(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
}));

// Logs & parsers
if (NODE_ENV !== 'production') app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' })); // upload file dùng multer riêng
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.disable('x-powered-by');


if (process.env.TRUST_PROXY?.toLowerCase() === 'true') {
    app.set('trust proxy', 1);
}

// TẮT ETag toàn app (tránh 304)
app.disable('etag');

// CẤM CACHE cho các API JSON (tránh 304 + body trống trên XHR)
app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
        res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
        res.set('Surrogate-Control', 'no-store');
    }
    next();
});


app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));


app.get('/health', async (_req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: 'ok', db: 'up' });
    } catch {
        res.status(500).json({ status: 'degraded', db: 'down' });
    }
});

app.use('/api/admin', adminRoutes);
app.use('/api/client', clientRoutes);


app.use(notFound);
app.use(errorHandler);

const server = app.listen(PORT, () => {
    console.log(`[server] ${NODE_ENV} listening on http://localhost:${PORT}`);
    console.log(`[server] CORS origin → ${FRONTEND_URL}`);
});

async function shutdown(signal) {
    try {
        console.log(`[server] Received ${signal} → closing HTTP server...`);
        await new Promise((resolve) => server.close(resolve));
        console.log('[server] HTTP server closed. Disconnecting Prisma...');
        await prisma.$disconnect();
        console.log('[server] Prisma disconnected. Bye');
        process.exit(0);
    } catch (err) {
        console.error('[server] Error during shutdown:', err);
        process.exit(1);
    }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
