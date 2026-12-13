const { test, expect, expectMoney, chartData, fillFields } = require('./fixtures');

test.beforeEach(async ({ page }) => { await page.goto('/tools/retiro.html'); });

test('Retiro: regla del 4%, capital faltante y gráfico de agotamiento', async ({ page }) => {
    await fillFields(page, { 'Rendimiento anual esperado (%)': 0, 'Inflación anual esperada (%)': 0, 'Capital actual (opcional, $)': 10000000 });
    await page.getByRole('button', { name: 'Calcular', exact: true }).click();
    await expectMoney(page.locator('#capitalObjetivo'), 60000000);
    await expectMoney(page.locator('#faltaAcumular'), 50000000);
    await expect(page.locator('#anosCobertura')).toHaveText('25 años');
    const chart = await chartData(page, 'retiroChart');
    expect(chart.datasets[0].data[0]).toBe(60000000);
    expect(chart.datasets[0].data.at(-1)).toBe(0);
    expect(chart.labels).toHaveLength(26);
});

test('Retiro: modifica tasa y gasto y reconoce el objetivo alcanzado', async ({ page }) => {
    await fillFields(page, { 'Gasto mensual deseado ($)': 1000, 'Tasa de retiro anual (%)': 5, 'Capital actual (opcional, $)': 250000 });
    const calculate = page.getByRole('button', { name: 'Calcular', exact: true });
    await calculate.click();
    await expectMoney(page.locator('#capitalObjetivo'), 240000);
    await expect(page.locator('#faltaAcumular')).toHaveText('Ya lo lograste!');
    await page.getByLabel('Gasto mensual deseado ($)', { exact: true }).fill('2000');
    await expect(page.getByRole('status')).toBeVisible();
    await calculate.click();
    await expectMoney(page.locator('#capitalObjetivo'), 480000);
    await expectMoney(page.locator('#faltaAcumular'), 230000);
    await expect(page.getByRole('status')).toBeHidden();
});

test('Retiro: inflación y rendimiento modifican los años de cobertura', async ({ page }) => {
    await fillFields(page, { 'Rendimiento anual esperado (%)': 0, 'Inflación anual esperada (%)': 10 });
    const calculate = page.getByRole('button', { name: 'Calcular', exact: true });
    await calculate.click();
    await expect(page.locator('#anosCobertura')).toHaveText('13 años');
    expect((await chartData(page, 'retiroChart')).datasets[0].data.at(-1)).toBe(0);
    await fillFields(page, { 'Rendimiento anual esperado (%)': 10, 'Inflación anual esperada (%)': 0 });
    await calculate.click();
    await expect(page.locator('#anosCobertura')).toHaveText('50 años');
    expect((await chartData(page, 'retiroChart')).datasets[0].data.at(-1)).toBeGreaterThan(60000000);
});

test('Retiro: bloquea tasa cero y campos obligatorios vacíos', async ({ page }) => {
    const rate = page.getByLabel('Tasa de retiro anual (%)', { exact: true });
    const calculate = page.getByRole('button', { name: 'Calcular', exact: true });
    await rate.fill('0');
    await calculate.click();
    await expect(rate).toBeFocused();
    await expect(page.locator('#results')).toBeHidden();
    await rate.fill('4');
    const income = page.getByLabel('Gasto mensual deseado ($)', { exact: true });
    await income.fill('');
    await calculate.click();
    await expect(income).toBeFocused();
    await expect(page.locator('#results')).toBeHidden();
});
