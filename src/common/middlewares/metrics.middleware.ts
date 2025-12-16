import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as client from 'prom-client';

const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics();

const httpRequestDurationMicroseconds = new client.Histogram({
    name: 'http_request_duration_ms',
    help: 'Duration of HTTP requests in ms',
    labelNames: ['method', 'route', 'code'],
    buckets: [50, 100, 200, 300, 400, 500, 1000, 2000],
});

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        const start = process.hrtime();

        res.on('finish', () => {
            const [seconds, nanoseconds] = process.hrtime(start);
            const durationInMs = seconds * 1000 + nanoseconds / 1e6;

            httpRequestDurationMicroseconds
                .labels(req.method, req.route ? req.route.path : req.path, res.statusCode.toString())
                .observe(durationInMs);

            // console.log(`Request Method: ${req.method}`);
            // console.log(`Request URL: ${req.originalUrl}`);
            // console.log(`Request Body: ${JSON.stringify(req.body)}`);
            // console.log(`Response Status: ${res.statusCode}`);
            // console.log(`Request Duration: ${durationInMs} ms`);
        });

        next();
    }
}
