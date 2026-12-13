const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateCoastFire } = require('../js/tools/coast-fire.js');

const defaults = {
    monthlyIncome: 1000,
    withdrawalRate: 4,
    currentAge: 30,
    retirementAge: 65,
    pessimisticRate: 6,
    optimisticRate: 8
};

test('objetivo del 4% y capitales que llegan a ese objetivo sin nuevos aportes', () => {
    const result = calculateCoastFire(defaults);
    assert.equal(result.annualIncome, 12000);
    assert.equal(result.retirementCapital, 300000);
    assert.equal(result.years, 35);
    assert.ok(Math.abs(result.pessimisticCapital - 39031.565462) < 0.01);
    assert.ok(Math.abs(result.optimisticCapital - 20290.3624) < 0.01);
    for (const [capital, rate] of [[result.pessimisticCapital, 6], [result.optimisticCapital, 8]]) {
        let balance = capital;
        for (let year = 0; year < result.years; year++) balance *= 1 + rate / 100;
        assert.ok(Math.abs(balance - result.retirementCapital) < 0.000001);
    }
    assert.ok(result.pessimisticCapital > result.optimisticCapital);
});

test('cambiar tasa de retiro y monto mensual modifica el objetivo', () => {
    const result = calculateCoastFire({ ...defaults, monthlyIncome: 2000, withdrawalRate: 3 });
    assert.equal(result.retirementCapital, 800000);
});

test('retiro inmediato requiere el capital completo en ambos escenarios', () => {
    const result = calculateCoastFire({ ...defaults, retirementAge: 30 });
    assert.equal(result.years, 0);
    assert.equal(result.pessimisticCapital, 300000);
    assert.equal(result.optimisticCapital, 300000);
});

test('rendimientos nulos, negativos e iguales', () => {
    const zero = calculateCoastFire({ ...defaults, pessimisticRate: 0, optimisticRate: 0 });
    assert.equal(zero.pessimisticCapital, 300000);
    assert.equal(zero.optimisticCapital, 300000);
    const negative = calculateCoastFire({ ...defaults, pessimisticRate: -2, optimisticRate: 0 });
    assert.ok(negative.pessimisticCapital > negative.retirementCapital);
    const equal = calculateCoastFire({ ...defaults, pessimisticRate: 6, optimisticRate: 6 });
    assert.equal(equal.pessimisticCapital, equal.optimisticCapital);
});

test('validación de entradas y coherencia de escenarios', () => {
    const invalidInputs = [
        { monthlyIncome: NaN }, { monthlyIncome: Infinity }, { monthlyIncome: 0 },
        { monthlyIncome: -1 }, { withdrawalRate: 0 }, { withdrawalRate: -4 },
        { withdrawalRate: 101 }, { currentAge: -1 }, { currentAge: 30.5 },
        { retirementAge: 121 }, { retirementAge: 29 }, { pessimisticRate: -100 },
        { optimisticRate: 101 }, { pessimisticRate: 9, optimisticRate: 8 }
    ];
    for (const overrides of invalidInputs) {
        assert.throws(() => calculateCoastFire({ ...defaults, ...overrides }), Error);
    }
});

test('rechaza resultados fuera del rango numérico', () => {
    assert.throws(() => calculateCoastFire({ ...defaults, monthlyIncome: Number.MAX_VALUE }), /rango/);
    assert.throws(() => calculateCoastFire({ ...defaults, currentAge: 0, retirementAge: 120, pessimisticRate: -99.99 }), /rango/);
});
