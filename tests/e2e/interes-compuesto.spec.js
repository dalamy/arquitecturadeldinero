const { test, expect, expectMoney, chartData, fillFields } = require('./fixtures');

test.beforeEach(async ({ page }) => { await page.goto('/tools/interes-compuesto.html'); });

test('Interés compuesto: aportes sin interés y gráfico anual', async ({ page }) => {
    await fillFields(page, { 'Capital inicial ($)': 1000, 'Aporte mensual ($)': 100, 'Tasa de interés anual (%)': 0, 'Período (años)': 2 });
    await page.getByRole('button', { name: 'Calcular', exact: true }).click();
    await expectMoney(page.locator('#montoFinal'), 3400);
    await expectMoney(page.locator('#totalInvertido'), 3400);
    await expectMoney(page.locator('#interesesGanados'), 0);
    const chart = await chartData(page, 'growthChart');
    expect(chart.labels).toEqual(['Año 0', 'Año 1', 'Año 2']);
    expect(chart.datasets[0].data).toEqual([1000, 2200, 3400]);
});

test('Interés compuesto: capitaliza mensualmente, avisa cambios y recalcula', async ({ page }) => {
    await fillFields(page, { 'Capital inicial ($)': 1000, 'Aporte mensual ($)': 0, 'Tasa de interés anual (%)': 12, 'Período (años)': 1 });
    const calculate = page.getByRole('button', { name: 'Calcular', exact: true });
    await calculate.click();
    await expectMoney(page.locator('#montoFinal'), 1126.83);
    await expectMoney(page.locator('#interesesGanados'), 126.83);
    await page.getByLabel('Capital inicial ($)', { exact: true }).fill('2000');
    await expect(page.getByRole('status')).toContainText('Volvé a calcular');
    await calculate.click();
    await expectMoney(page.locator('#montoFinal'), 2253.65);
    await expect(page.getByRole('status')).toBeHidden();
    expect((await chartData(page, 'growthChart')).datasets[0].data.at(-1)).toBeCloseTo(2253.65, 2);
});

test('Interés compuesto: capital y aportes en cero no producen NaN', async ({ page }) => {
    await fillFields(page, { 'Capital inicial ($)': 0, 'Aporte mensual ($)': 0 });
    await page.getByRole('button', { name: 'Calcular', exact: true }).click();
    await expectMoney(page.locator('#montoFinal'), 0);
    await expect(page.locator('#rendimiento')).toHaveText('0.00%');
    await expect(page.locator('#results')).not.toContainText(/NaN|Infinity/);
});

test('Interés compuesto: bloquea datos vacíos, negativos y años fraccionarios', async ({ page }) => {
    const capital = page.getByLabel('Capital inicial ($)', { exact: true });
    const years = page.getByLabel('Período (años)', { exact: true });
    const calculate = page.getByRole('button', { name: 'Calcular', exact: true });
    for (const invalid of ['', '-1']) {
        await capital.fill(invalid);
        await calculate.click();
        await expect(capital).toBeFocused();
        await expect(page.locator('#results')).toBeHidden();
    }
    await capital.fill('1000');
    await years.fill('1.5');
    await calculate.click();
    await expect(years).toBeFocused();
    await expect(page.locator('#results')).toBeHidden();
    await years.fill('1');
    await calculate.click();
    await expect(page.locator('#results')).toBeVisible();
});
