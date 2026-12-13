const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests/e2e',
    testMatch: '**/*.spec.js',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    workers: process.env.CI ? 2 : 4,
    timeout: 20000,
    expect: { timeout: 5000 },
    outputDir: 'output/playwright/results',
    reporter: [['list'], ['html', { outputFolder: 'output/playwright/report', open: 'never' }]],
    use: {
        baseURL: 'http://127.0.0.1:4173',
        locale: 'es-AR',
        timezoneId: 'America/Argentina/Buenos_Aires',
        reducedMotion: 'reduce',
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure'
    },
    projects: [
        { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
        { name: 'chromium-mobile', use: { browserName: 'chromium', viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } }
    ],
    webServer: {
        command: 'node tests/e2e/server.cjs',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: false,
        timeout: 15000
    }
});
