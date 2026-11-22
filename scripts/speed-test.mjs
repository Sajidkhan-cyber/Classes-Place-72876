#!/usr/bin/env node
/**
 * Speed test script for classesplace.com
 * Usage: node scripts/speed-test.mjs [url]
 * Default URL: https://classesplace.com
 */

import { performance } from 'perf_hooks';

const BASE_URL = process.argv[2] || 'https://classesplace.com';

const PAGES = ['/', '/blog', '/contact'];

const RATINGS = {
    ttfb:  { good: 0.8,  ok: 1.8 },
    total: { good: 2.0,  ok: 4.0 },
    size:  { good: 500_000, ok: 1_500_000 },
};

function rate(value, thresholds) {
    if (value <= thresholds.good) return '✅ Good';
    if (value <= thresholds.ok)   return '⚠️  OK';
    return '❌ Slow';
}

function formatBytes(bytes) {
    if (bytes < 1024)        return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function testPage(url) {
    const t0 = performance.now();
    let ttfb, totalTime, status, contentLength, contentType;

    try {
        const res = await fetch(url, {
            headers: { 'User-Agent': 'SpeedTest/1.0 (classesplace.com diagnostics)' },
        });
        ttfb = (performance.now() - t0) / 1000;
        status = res.status;
        contentType = res.headers.get('content-type') || '';

        const body = await res.text();
        totalTime = (performance.now() - t0) / 1000;
        contentLength = new TextEncoder().encode(body).length;
    } catch (err) {
        return { url, error: err.message };
    }

    return { url, status, ttfb, totalTime, contentLength, contentType };
}

async function run() {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`  Speed Test — ${BASE_URL}`);
    console.log(`  ${new Date().toUTCString()}`);
    console.log(`${'='.repeat(60)}\n`);

    const results = [];

    for (const path of PAGES) {
        const url = `${BASE_URL}${path}`;
        process.stdout.write(`Testing ${url} ... `);
        const result = await testPage(url);
        results.push(result);

        if (result.error) {
            console.log(`ERROR: ${result.error}`);
            continue;
        }

        console.log(`HTTP ${result.status}`);
        console.log(`  TTFB:        ${result.ttfb.toFixed(3)}s  ${rate(result.ttfb, RATINGS.ttfb)}`);
        console.log(`  Total Time:  ${result.totalTime.toFixed(3)}s  ${rate(result.totalTime, RATINGS.total)}`);
        console.log(`  Page Size:   ${formatBytes(result.contentLength)}  ${rate(result.contentLength, RATINGS.size)}`);
        console.log(`  Content-Type: ${result.contentType}`);
        console.log('');
    }

    // Summary
    const successful = results.filter(r => !r.error && r.status === 200);
    if (successful.length > 0) {
        const avgTtfb  = successful.reduce((s, r) => s + r.ttfb, 0) / successful.length;
        const avgTotal = successful.reduce((s, r) => s + r.totalTime, 0) / successful.length;
        const totalBytes = successful.reduce((s, r) => s + r.contentLength, 0);

        console.log(`${'─'.repeat(60)}`);
        console.log('  Summary');
        console.log(`${'─'.repeat(60)}`);
        console.log(`  Pages tested:   ${successful.length}`);
        console.log(`  Avg TTFB:       ${avgTtfb.toFixed(3)}s   ${rate(avgTtfb, RATINGS.ttfb)}`);
        console.log(`  Avg Total Time: ${avgTotal.toFixed(3)}s   ${rate(avgTotal, RATINGS.total)}`);
        console.log(`  Total Payload:  ${formatBytes(totalBytes)}`);
    } else {
        console.log('No pages returned HTTP 200. Site may be password-protected or unreachable from this environment.');
    }

    console.log(`\n${'='.repeat(60)}\n`);

    const hasSlow = successful.some(r => r.ttfb > RATINGS.ttfb.ok || r.totalTime > RATINGS.total.ok);
    process.exit(hasSlow ? 1 : 0);
}

run();
