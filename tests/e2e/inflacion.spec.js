const { test, expect, chartData } = require('./fixtures');

test.beforeEach(async ({ page }) => { await page.goto('/tools/inflacion.html'); });

test('Inflación: carga la serie, el promedio y la acumulada al abrir', async ({ page }) => {
    await expect(page.locator('.data-note')).toContainText('2014–2024');
    await expect(page.locator('#promedio10')).toHaveText('70.22%');
    await expect(page.locator('#acumuladaTotal')).toHaveText('16587.13%');
    const chart = await chartData(page, 'inflacionChart');
    expect(chart.labels).toHaveLength(11);
    expect(chart.datasets[0].data.at(-1)).toBe(117.8);
});

test('Inflación: la vista acumulada cambia el gráfico y conserva la estadística total', async ({ page }) => {
    await page.getByLabel('Tipo de visualización', { exact: true }).selectOption('acumulada');
    await expect(page.locator('#acumuladaTotal')).toHaveText('16587.13%');
    const chart = await chartData(page, 'inflacionChart');
    expect(chart.datasets[0].label).toBe('Inflación Acumulada (%)');
    expect(chart.datasets[0].data.at(-1)).toBeCloseTo(16587.13, 2);
    await page.getByLabel('Tipo de visualización', { exact: true }).selectOption('anual');
    await expect(page.locator('#acumuladaTotal')).toHaveText('16587.13%');
    expect((await chartData(page, 'inflacionChart')).datasets[0].data.at(-1)).toBe(117.8);
});

test('Inflación: cambia de región automáticamente y el botón mantiene el resultado', async ({ page }) => {
    await page.getByLabel('Seleccionar región', { exact: true }).selectOption('usa');
    await expect(page.locator('#promedio10')).toHaveText('2.86%');
    expect((await chartData(page, 'inflacionChart')).datasets[0].data.at(-1)).toBe(2.9);
    const total = await page.locator('#acumuladaTotal').textContent();
    await expect(page.locator('#acumuladaTotal')).not.toHaveText('16587.13%');
    await page.getByRole('button', { name: 'Visualizar', exact: true }).click();
    await expect(page.locator('#acumuladaTotal')).toHaveText(total);
    await page.getByLabel('Seleccionar región', { exact: true }).selectOption('global');
    await expect(page.locator('#promedio10')).toHaveText('4.52%');
    expect((await chartData(page, 'inflacionChart')).datasets[0].data.at(-1)).toBe(5.8);
});
