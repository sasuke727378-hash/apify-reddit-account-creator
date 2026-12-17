import { Actor } from 'apify';
import { PlaywrightCrawler } from '@crawlee/playwright';

await Actor.init();
const input = await Actor.getInput() ?? {};
const startUrls = input.startUrls ?? [];
const allowedDomains = new Set((input.allowedDomains ?? []).map((d) => d.toLowerCase()));
const maxRequests = Math.min(Math.max(Number(input.maxRequestsPerCrawl ?? 5), 1), 20);

if (!startUrls.length) throw new Error('Add at least one URL in startUrls.');
if (!allowedDomains.size) throw new Error('Add the domains you own or are authorized to test in allowedDomains.');

const requests = startUrls.map((item) => {
    const url = new URL(typeof item === 'string' ? item : item.url);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error(`Unsupported URL protocol: ${url.protocol}`);
    if (!allowedDomains.has(url.hostname.toLowerCase())) throw new Error(`Host ${url.hostname} is not in allowedDomains.`);
    return { url: url.toString() };
}).slice(0, maxRequests);

const crawler = new PlaywrightCrawler({
    headless: true,
    maxRequestsPerCrawl: maxRequests,
    maxConcurrency: 1,
    requestHandlerTimeoutSecs: 60,
    requestHandler: async ({ page, request, log }) => {
        const response = await page.goto(request.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        const result = {
            url: page.url(),
            statusCode: response?.status() ?? null,
            title: await page.title(),
            pageTextPreview: (await page.locator('body').innerText().catch(() => '')).slice(0, 1000),
            checkedAt: new Date().toISOString(),
        };
        await Actor.pushData(result);
        log.info(`Checked ${result.url}: HTTP ${result.statusCode ?? 'unknown'}`);
    },
});
try { await crawler.run(requests); } finally { await Actor.exit(); }
