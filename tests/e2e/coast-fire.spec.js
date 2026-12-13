const { test, expect, expectMoney, fillFields } = require('./fixtures');

test.beforeEach(async ({ page }) => { await page.goto('/tools/coast-fire.html'); });

test('Coast FIRE: calcula los dos escenarios iniciales y el objetivo de retiro', async ({ page }) => {
    await expectMoney(page.locator('#capitalObjetivo'), 300000);
    await expectMoney(page.locator('#coastPesimista'), 39031.57);
    await expectMoney(page.locator('#coastOptimista'), 20290.36);
    await expect(page.locator('#anosCrecimiento')).toHaveText('35 años');
    await expect(page.locator('#ingresoAnual')).toHaveText('$ 12.000,00');
});

test('Coast FIRE: conecta los seis inputs con el cálculo y el resultado móvil', async ({ page, isMobile }) => {
    await fillFields(page, {
        'Jubilación mensual deseada ($)': 2000, 'Tasa de retiro anual (%)': 3,
        'Tu edad actual': 40, 'Edad de retiro': 42, 'CAGR pesimista (%)': 5, 'CAGR optimista (%)': 10
    });
    await page.getByRole('button', { name: 'Calcular Coast FIRE', exact: true }).click();
    await expectMoney(page.locator('#capitalObjetivo'), 800000);
    await expectMoney(page.locator('#coastPesimista'), 725623.58);
    await expectMoney(page.locator('#coastOptimista'), 661157.02);
    await expect(page.locator('#anosCrecimiento')).toHaveText('2 años');
    if (isMobile) await expect(page.locator('#coastResults')).toBeFocused();
});

test('Coast FIRE: retiro inmediato y rendimientos nulos o negativos', async ({ page }) => {
    await page.getByLabel('Edad de retiro', { exact: true }).fill('30');
    await expectMoney(page.locator('#coastPesimista'), 300000);
    await expectMoney(page.locator('#coastOptimista'), 300000);
    await expect(page.locator('#coastExplicacion')).toContainText('no hay tiempo de crecimiento');
    await fillFields(page, { 'Edad de retiro': 31, 'CAGR pesimista (%)': -20, 'CAGR optimista (%)': 0 });
    await expectMoney(page.locator('#coastPesimista'), 375000);
    await expectMoney(page.locator('#coastOptimista'), 300000);
});

for (const { label, value, message } of [
    { label: 'Jubilación mensual deseada ($)', value: '', message: /Completá todos/ },
    { label: 'Jubilación mensual deseada ($)', value: '0', message: /ingreso mensual/ },
    { label: 'Tasa de retiro anual (%)', value: '0', message: /tasa de retiro/ },
    { label: 'Edad de retiro', value: '29', message: /mayor o igual/ },
    { label: 'Tu edad actual', value: '30.5', message: /enteros/ },
    { label: 'CAGR pesimista (%)', value: '9', message: /optimista.*mayor o igual/ },
    { label: 'CAGR pesimista (%)', value: '-100', message: /CAGR deben estar/ }
]) {
    test(`Coast FIRE: rechaza ${label} = ${value || 'vacío'} y recupera resultados`, async ({ page }) => {
        const input = page.getByLabel(label, { exact: true });
        const original = await input.inputValue();
        await input.fill(value);
        await expect(page.getByRole('alert')).toHaveText(message);
        await expect(page.locator('#coastResults')).toBeHidden();
        await input.fill(original);
        await expect(page.getByRole('alert')).toBeHidden();
        await expectMoney(page.locator('#coastPesimista'), 39031.57);
    });
}
