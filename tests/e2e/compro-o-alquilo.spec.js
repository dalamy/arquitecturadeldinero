const { test, expect, expectMoney, chartData, fillFields } = require('./fixtures');

async function setSimpleScenario(page, overrides = {}) {
    await fillFields(page, {
        'Valor de la propiedad ($)': 120000, 'Pago inicial / anticipo ($)': 120000,
        'Gastos de compra ($)': 0, 'Tasa de interés hipotecaria anual (%)': 0,
        'Expensas extraordinarias (dueño) - mensual ($)': 0, 'Mantenimiento anual estimado ($)': 0,
        'Apreciación anual de la propiedad (%)': 0, 'Alquiler mensual ($)': 1000,
        'Aumento anual del alquiler (%)': 0, 'Rendimiento anual de inversiones (%)': 0,
        'Período a comparar (años)': 1, ...overrides
    });
}

test.beforeEach(async ({ page }) => { await page.goto('/tools/compro-o-alquilo.html'); });

test('Vivienda: compara patrimonios con un caso verificable sin intereses', async ({ page }) => {
    await setSimpleScenario(page);
    await page.getByRole('button', { name: 'Comparar escenarios', exact: true }).click();
    await expectMoney(page.locator('#patrimonioCompra'), 132000);
    await expectMoney(page.locator('#patrimonioAlquiler'), 120000);
    await expectMoney(page.locator('#diferencia'), 12000);
    await expect(page.locator('#mejorOpcion')).toHaveText('Comprar');
    await expect(page.locator('#results details')).not.toHaveAttribute('open', '');
    await page.getByText('Ver desglose de pagos, hipoteca y patrimonio', { exact: true }).click();
    await expectMoney(page.locator('#cuotaHipoteca'), 0);
    await expectMoney(page.locator('#presupuestoFijo'), 1000);
    const chart = await chartData(page, 'comparacionChart');
    expect(chart.datasets[0].data).toEqual([120000, 132000]);
    expect(chart.datasets[1].data).toEqual([120000, 120000]);
});

test('Vivienda: hipoteca a tasa cero y amortización completa', async ({ page }) => {
    await setSimpleScenario(page, { 'Pago inicial / anticipo ($)': 0 });
    await page.getByRole('button', { name: 'Comparar escenarios', exact: true }).click();
    await page.getByText('Ver desglose de pagos, hipoteca y patrimonio', { exact: true }).click();
    await expectMoney(page.locator('#cuotaHipoteca'), 10000);
    await expectMoney(page.locator('#capitalFinanciado'), 120000);
    await expectMoney(page.locator('#interesesTotales'), 0);
    await expectMoney(page.locator('#patrimonioCompra'), 120000);
    await expectMoney(page.locator('#patrimonioAlquiler'), 108000);
});

test('Vivienda: calcula cuota francesa e intereses con una tasa positiva', async ({ page }) => {
    await setSimpleScenario(page, { 'Pago inicial / anticipo ($)': 0, 'Tasa de interés hipotecaria anual (%)': 12 });
    await page.getByRole('button', { name: 'Comparar escenarios', exact: true }).click();
    await page.getByText('Ver desglose de pagos, hipoteca y patrimonio', { exact: true }).click();
    await expectMoney(page.locator('#cuotaHipoteca'), 10661.85);
    await expectMoney(page.locator('#interesesTotales'), 7942.26);
    await expectMoney(page.locator('#patrimonioAlquiler'), 115942.26);
});

test('Vivienda: muestra el escenario de alquilar cuando genera más patrimonio', async ({ page }) => {
    await setSimpleScenario(page, { 'Gastos de compra ($)': 50000 });
    await page.getByRole('button', { name: 'Comparar escenarios', exact: true }).click();
    await expect(page.locator('#mejorOpcion')).toHaveText('Alquilar + Invertir');
    await expectMoney(page.locator('#patrimonioAlquiler'), 170000);
    await expectMoney(page.locator('#diferencia'), 38000);
    await expect(page.locator('#interpretacionTexto')).toContainText('Alquilar + Invertir');
});

test('Vivienda: valida el anticipo y recupera el cálculo al corregirlo', async ({ page }) => {
    await setSimpleScenario(page);
    const button = page.getByRole('button', { name: 'Comparar escenarios', exact: true });
    const downPayment = page.getByLabel('Pago inicial / anticipo ($)', { exact: true });
    await button.click();
    await downPayment.fill('200000');
    await expect(page.getByRole('status')).toBeVisible();
    await button.click();
    await expect(page.getByRole('alert')).toContainText('anticipo no puede ser mayor');
    await expect(downPayment).toBeFocused();
    await expect(downPayment).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#results')).toBeHidden();
    await downPayment.fill('120000');
    await expect(downPayment).not.toHaveAttribute('aria-describedby', /Error/);
    await button.click();
    await expectMoney(page.locator('#patrimonioCompra'), 132000);
    await expect(page.getByRole('alert')).toBeHidden();
});

test('Vivienda: identifica empates sin recomendar un ganador ni mostrar NaN', async ({ page }) => {
    await setSimpleScenario(page, { 'Alquiler mensual ($)': 0 });
    const button = page.getByRole('button', { name: 'Comparar escenarios', exact: true });
    await button.click();
    await expect(page.locator('#mejorOpcion')).toHaveText('Empate');
    await expectMoney(page.locator('#diferencia'), 0);
    await expect(page.locator('#interpretacionTexto')).toContainText('mismo patrimonio');
    await setSimpleScenario(page, { 'Valor de la propiedad ($)': 0, 'Pago inicial / anticipo ($)': 0, 'Alquiler mensual ($)': 0 });
    await button.click();
    await expect(page.locator('#mejorOpcion')).toHaveText('Empate');
    await expect(page.locator('#results')).not.toContainText(/NaN|Infinity/);
});
