import { widget } from '../lib/core.mjs';
export default async req => widget(req);
export const config = { path: '/api/widget', rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
