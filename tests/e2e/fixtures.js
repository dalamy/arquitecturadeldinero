const { test: base, expect } = require('@playwright/test');
const path = require('node:path');

const chartURL = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
const chartPath = path.join(path.dirname(require.resolve('chart.js')), 'chart.umd.js');

// Run the real pinned Chart.js bundle, without depending on the public CDN or fonts.
const test = base.extend({
    page: async ({ page, baseURL }, use, testInfo) => {
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('response', response => {
            if (response.url().startsWith(baseURL) && /\.(js|css|svg)(\?|$)/.test(response.url()) && response.status() >= 400) {
                errors.push(`Asset ${response.status()}: ${response.url()}`);
            }
        });
        page.on('dialog', dialog => {
            errors.push(`Unexpected ${dialog.type()}: ${dialog.message()}`);
            void dialog.dismiss();
        });
        await page.route(chartURL, route => route.fulfill({ path: chartPath, contentType: 'text/javascript' }));
        await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ body: '', contentType: 'text/css' }));
        await page.route('https://fonts.gstatic.com/**', route => route.abort());
        await use(page);
        if (errors.length) await testInfo.attach('browser-errors', { body: JSON.stringify(errors, null, 2), contentType: 'application/json' });
        expect(errors, 'No debe haber excepciones JavaScript ni alertas inesperadas').toEqual([]);
    }
});

async function expectMoney(locator, value) {
    const formatted = '$ ' + value.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    await expect(locator).toHaveText(formatted);
}

async function chartData(page, id) {
    await expect(page.locator(`#${id}`)).toBeVisible();
    await expect.poll(() => page.locator(`#${id}`).evaluate(canvas => {
        const chart = window.Chart?.getChart(canvas);
        return Boolean(chart && chart.width > 0 && chart.height > 0 && chart.data.datasets.length);
    })).toBe(true);
    return page.locator(`#${id}`).evaluate(canvas => {
        const chart = window.Chart.getChart(canvas);
        return { labels: chart.data.labels, datasets: chart.data.datasets.map(set => ({ label: set.label, data: Array.from(set.data) })) };
    });
}

async function fillFields(page, fields) {
    for (const [label, value] of Object.entries(fields)) {
        await page.getByLabel(label, { exact: true }).fill(String(value));
    }
}

module.exports = { test, expect, expectMoney, chartData, fillFields, chartURL };
