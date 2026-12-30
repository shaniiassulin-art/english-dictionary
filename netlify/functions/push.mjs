import { api } from '../lib/core.mjs';
export default async req => api(req);
export const config = { path: '/api/push', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
