# Authorized Website Smoke Test (Apify + Playwright)

A bounded Actor for checking page availability and basic metadata on websites you own or have explicit permission to test.

## Features
- Visits only HTTP/HTTPS URLs.
- Requires every hostname to be explicitly listed in `allowedDomains`.
- Limits each run to 1–20 pages with concurrency set to 1.
- Saves HTTP status, page title, URL, a short text preview, and timestamp.
- Does not create accounts, submit forms, solve CAPTCHAs, use proxies, or rotate browser identities.

## Input example
```json
{
  "startUrls": ["https://example.com/", "https://example.com/about"],
  "allowedDomains": ["example.com"],
  "maxRequestsPerCrawl": 5
}
```
Replace `example.com` with a domain you own or are authorized to test. Hostname matching is exact; list `www.example.com` separately if needed.

## Run locally
```bash
npm install
npx playwright install chromium
npm start
```
