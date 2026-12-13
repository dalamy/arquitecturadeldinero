const { test, expect, fillFields } = require('./fixtures');

test.beforeEach(async ({ page }) => { await page.goto('/tools/conversor-inflacion.html'); });

test('Conversor: convierte ARS entre años elegidos e identifica el monto original', async ({ page }) => {
    await page.getByLabel('Monto original', { exact: true }).fill('1000');
    await page.getByLabel('Año origen', { exact: true }).selectOption('2023');
    await page.getByLabel('Año destino', { exact: true }).selectOption('2024');
    await page.getByRole('button', { name: 'Convertir', exact: true }).click();
    await expect(page.locator('#textoOrigen')).toHaveText('En 2023: $ 1.000,00');
    await expect(page.locator('#textoDestino')).toHaveText('En 2024 equivale a');
    await expect(page.locator('#montoConvertido')).toHaveText('$ 2.178,00');
    await expect(page.locator('#inflacionAcumulada')).toHaveText('117.80%');
    await expect(page.locator('#inflacionPromedio')).toHaveText('117.80%');
});

test('Conversor: cambia a USD y acumula varios años sin incluir el año origen', async ({ page }) => {
    await page.getByLabel('Moneda', { exact: true }).selectOption('USD');
    await page.getByLabel('Monto original', { exact: true }).fill('1000');
    await page.getByLabel('Año origen', { exact: true }).selectOption('2020');
    await page.getByLabel('Año destino', { exact: true }).selectOption('2022');
    await page.getByRole('button', { name: 'Convertir', exact: true }).click();
    await expect(page.locator('#montoConvertido')).toHaveText('US$ 1.130,76');
    await expect(page.locator('#inflacionAcumulada')).toHaveText('13.08%');
    await expect(page.locator('#anosTranscurridos')).toHaveText('2 años');
});

test('Conversor: rechaza años iguales/invertidos y permite corregir y recalcular', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Convertir', exact: true });
    const destination = page.getByLabel('Año destino', { exact: true });
    await page.getByLabel('Año origen', { exact: true }).selectOption('2023');
    for (const year of ['2023', '2022']) {
        await destination.selectOption(year);
        await button.click();
        await expect(page.getByRole('alert')).toContainText('posterior al año origen');
        await expect(destination).toBeFocused();
        await expect(page.locator('#results')).toBeHidden();
    }
    await destination.selectOption('2024');
    await button.click();
    await expect(page.locator('#results')).toBeVisible();
    await expect(page.getByRole('alert')).toBeHidden();
    await page.getByLabel('Monto original', { exact: true }).fill('123.45');
    await expect(page.getByRole('status')).toBeVisible();
    await button.click();
    await expect(page.locator('#montoConvertido')).toHaveText('$ 268,87');
    await expect(page.getByRole('status')).toBeHidden();
});

test('Conversor: bloquea montos negativos y vacíos', async ({ page }) => {
    for (const value of ['-1', '']) {
        await fillFields(page, { 'Monto original': value });
        await page.getByRole('button', { name: 'Convertir', exact: true }).click();
        await expect(page.getByLabel('Monto original', { exact: true })).toBeFocused();
        await expect(page.locator('#results')).toBeHidden();
    }
});
