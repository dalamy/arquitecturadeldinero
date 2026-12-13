const { test, expect, chartURL } = require('./fixtures');

const tools = [
    { file: 'coast-fire', title: 'Coast FIRE', button: 'Calcular Coast FIRE', results: '#coastResults' },
    { file: 'interes-compuesto', title: 'Cálculo de Inversión', button: 'Calcular', chart: 'growthChart' },
    { file: 'retiro', title: 'Cálculo de Retiro', button: 'Calcular', chart: 'retiroChart' },
    { file: 'compro-o-alquilo', title: '¿Compro o alquilo?', button: 'Comparar escenarios', chart: 'comparacionChart' },
    { file: 'inflacion', title: 'Visualización de Inflación', button: 'Visualizar', chart: 'inflacionChart', automatic: true },
    { file: 'conversor-inflacion', title: 'Conversor de Inflación', button: 'Convertir' }
];

for (const tool of tools) {
    test(`${tool.title}: calcula, se adapta a pantallas y vuelve al catálogo`, async ({ page, isMobile }) => {
        await page.goto(`/tools/${tool.file}.html`);
        await expect(page.getByRole('heading', { level: 1, name: tool.title, exact: true })).toBeVisible();
        await page.getByRole('button', { name: tool.button, exact: true }).click();
        const results = page.locator(tool.results || '#results');
        await expect(results).toBeVisible();
        await expect(results).not.toContainText(/NaN|Infinity|undefined/);
        if (isMobile && !tool.automatic) await expect(results).toBeFocused();
        for (const width of [320, 768, 1440]) {
            await page.setViewportSize({ width, height: 900 });
            await expect.poll(() => page.evaluate(viewportWidth => document.documentElement.scrollWidth <= viewportWidth, width)).toBe(true);
        }
        await page.getByRole('link', { name: '← Herramientas', exact: true }).click();
        await expect(page).toHaveURL(/\/index\.html#herramientas$/);
        await expect(page.locator('.tool-card:visible')).toHaveCount(9);
    });
}

for (const tool of tools.filter(tool => tool.chart)) {
    test(`${tool.title}: mantiene resultados si no carga Chart.js`, async ({ page }) => {
        await page.route(chartURL, route => route.abort());
        await page.goto(`/tools/${tool.file}.html`);
        if (!tool.automatic) await page.getByRole('button', { name: tool.button, exact: true }).click();
        await expect(page.locator('#results')).toBeVisible();
        await expect(page.locator('#results')).not.toContainText(/NaN|Infinity|undefined/);
        await expect(page.locator('.chart-unavailable')).toHaveText('No se pudo cargar el gráfico. Los resultados numéricos siguen disponibles.');
        await expect(page.locator(`#${tool.chart}`)).toBeHidden();
    });
}

test('Inicio: filtros por objetivo, búsqueda sin tildes y restablecimiento', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.tool-card:visible')).toHaveCount(9);
    await page.getByRole('button', { name: 'Planificar mi retiro', exact: true }).click();
    await expect(page.locator('.tool-card:visible')).toHaveCount(2);
    const search = page.getByRole('searchbox', { name: 'Buscar una herramienta' });
    await search.fill('coast');
    await expect(page.getByRole('status')).toHaveText('1 herramienta · Planificar mi retiro');
    await search.fill('no existe');
    await expect(page.locator('.tool-card:visible')).toHaveCount(0);
    await page.getByRole('button', { name: 'Ver todas las herramientas', exact: true }).click();
    await expect(page.locator('.tool-card:visible')).toHaveCount(9);
    await expect(search).toBeFocused();
    await search.fill('inflacion');
    await expect(page.locator('.tool-card:visible')).toHaveCount(2);
    await page.getByRole('button', { name: 'Organizarme', exact: true }).click();
    await search.fill('');
    await expect(page.locator('.tool-card:visible')).toHaveCount(3);
    await page.getByRole('button', { name: 'Invertir', exact: true }).click();
    await expect(page.locator('.tool-card:visible')).toHaveCount(3);
    await page.getByRole('button', { name: 'Tomar decisiones', exact: true }).click();
    await expect(page.locator('.tool-card:visible')).toHaveCount(3);
});

for (const entry of ['menú', 'destacado', 'catálogo']) {
    test(`Inicio: abre Coast FIRE desde ${entry}`, async ({ page }) => {
        await page.goto('/');
        if (entry === 'menú') await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Coast FIRE', exact: true }).click();
        if (entry === 'destacado') await page.getByRole('link', { name: 'Calculá tu Coast FIRE: capital necesario hoy para tu retiro', exact: true }).click();
        if (entry === 'catálogo') await page.getByRole('link', { name: 'Calculá tu Coast FIRE', exact: true }).click();
        await expect(page).toHaveURL(/\/tools\/coast-fire\.html$/);
        await expect(page.getByRole('region', { name: 'Tu número Coast FIRE hoy' })).toBeVisible();
    });
}

test('Inicio: navegación por teclado, movimiento reducido y disposición adaptable', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Saltar al contenido', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
    for (const width of [320, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect.poll(() => page.evaluate(viewportWidth => document.documentElement.scrollWidth <= viewportWidth, width)).toBe(true);
    }
});

test('Inicio: sin JavaScript mantiene accesibles las nueve herramientas', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
        const page = await context.newPage();
        await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ body: '', contentType: 'text/css' }));
        await page.goto(baseURL);
        await expect(page.locator('.tool-card:visible')).toHaveCount(9);
        await expect(page.locator('#toolDiscovery')).toBeHidden();
        await page.getByRole('link', { name: 'Calculá tu Coast FIRE', exact: true }).click();
        await expect(page.getByText('Activá JavaScript para usar la calculadora Coast FIRE.', { exact: true })).toBeVisible();
    } finally {
        await context.close();
    }
});

test('404: permite regresar al inicio desde una ruta inexistente', async ({ page }) => {
    const response = await page.goto('/pagina-inexistente.html');
    expect(response.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: '404', exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Volver a herramientas →', exact: true }).click();
    await expect(page.locator('.tool-card:visible')).toHaveCount(9);
});
