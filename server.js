process.env.NODE_ENV = process.env.NODE_ENV || 'production';

import express from 'express';
import path from 'node:path';
import log4js from 'log4js';
import morgan from 'morgan';
import helmet from 'helmet';

const __dirname = import.meta.dirname;

const PORT = process.env.PORT || 8000;
const BASE_PATH = process.env.VITE_BASE_PATH || process.env.BASE_PATH || '/';
const DIST_DIR = path.join(__dirname, 'dist');
const HTML_CACHE_CONTROL = 'no-cache';
const healthPaths = ['/health', `${BASE_PATH}/health`];

const log = log4js.getLogger();
log.level = process.env.LOGGING_LEVEL || 'info';

const isStaticAsset = (url) =>
    url.startsWith(`${BASE_PATH}/static/`) ||
    /\.(?:css|js|map|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|eot)$/.test(url);

const isHealthOrMetrics = (url) => healthPaths.includes(url) || url === `${BASE_PATH}/metrics`;

morgan.token('short-date', () => new Date().toISOString());
morgan.token('remote', (req) => req.ip || req.connection?.remoteAddress || '-');
const conciseFormat = ':short-date :method :url :status :response-time ms :remote';

log4js.configure({
    appenders: {
        http: {
            type: 'stdout',
        },
    },
    categories: {
        default: {
            appenders: ['http'],
            level: 'info',
        },
    },
});

const httpLog = log4js.getLogger('http');

const app = express();
app.disable('x-powered-by');

app.use(
    helmet({
        contentSecurityPolicy: {
            reportOnly: true, // fjern denne naar det er trygt
            directives: {
                defaultSrc: ["'self'"],
                manifestSrc: ["'self'", 'https://idp.felleskomponent.no'],
                scriptSrc: [
                    "'self'",
                ],
                styleSrc: ["'self'", 'https://fonts.googleapis.com'],
                fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
                imgSrc: ["'self'", 'data:'],
                connectSrc: ["'self'"],
                objectSrc: ["'none'"],
                frameAncestors: ["'none'"],
                baseUri: ["'self'"],
                upgradeInsecureRequests: [],
            },
        },
    })
);

app.use(
    morgan(conciseFormat, {
        skip: (req) =>
            isStaticAsset(req.originalUrl || req.url) ||
            isHealthOrMetrics(req.originalUrl || req.url),
        stream: {
            write: (line) => httpLog.info(line.trim()),
        },
    })
);

app.use(
    `${BASE_PATH}/`,
    express.static(DIST_DIR, {
        etag: true,
        maxAge: '1y',
        setHeaders(res, filePath) {
            if (path.extname(filePath) === '.html') {
                res.setHeader('Cache-Control', HTML_CACHE_CONTROL);
            }
        },
    })
);


app.get(healthPaths, (req, res) => res.status(200).send('OK'));

app.get(`${BASE_PATH}/auth/header`, (req, res) => {
    const authorization = req.headers.authorization;

    if (!authorization || typeof authorization !== 'string') {
        return res.status(401).json({
            message: 'Authorization-header mangler',
        });
    }

    res.set('Authorization', authorization);
    res.sendStatus(200);
});

const spaRegex = new RegExp(`^${BASE_PATH}(?:/.*)?$`);
app.get(spaRegex, (req, res) => {
    if (req.path.startsWith(`${BASE_PATH}/api`)) {
        return res.json([]);
    }
    res.setHeader('Cache-Control', HTML_CACHE_CONTROL);
    res.sendFile(path.join(DIST_DIR, 'index.html'));
});

const server = app.listen(PORT, () => log.info(`Application started on http://localhost:${PORT}${BASE_PATH}`));

// Node runs as PID 1 in the container and ignores SIGTERM without an explicit handler
process.on('SIGTERM', () => server.close());
