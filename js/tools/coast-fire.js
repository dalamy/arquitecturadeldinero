function calculateCoastFire({ monthlyIncome, withdrawalRate, currentAge, retirementAge, pessimisticRate, optimisticRate }) {
    const values = [monthlyIncome, withdrawalRate, currentAge, retirementAge, pessimisticRate, optimisticRate];
    if (!values.every(Number.isFinite)) {
        throw new Error('Completá todos los campos con números válidos.');
    }
    if (monthlyIncome < 0.01) {
        throw new Error('El ingreso mensual debe ser al menos 0,01.');
    }
    if (withdrawalRate < 0.01 || withdrawalRate > 100) {
        throw new Error('La tasa de retiro debe estar entre 0,01% y 100%.');
    }
    if (![currentAge, retirementAge].every(age => Number.isInteger(age) && age >= 0 && age <= 120)) {
        throw new Error('Las edades deben ser números enteros entre 0 y 120.');
    }
    if (retirementAge < currentAge) {
        throw new Error('La edad de retiro debe ser mayor o igual a tu edad actual.');
    }
    if ([pessimisticRate, optimisticRate].some(rate => rate < -99.99 || rate > 100)) {
        throw new Error('Los CAGR deben estar entre -99,99% y 100%.');
    }
    if (pessimisticRate > optimisticRate) {
        throw new Error('El CAGR optimista debe ser mayor o igual al pesimista.');
    }

    const years = retirementAge - currentAge;
    const annualIncome = monthlyIncome * 12;
    const retirementCapital = annualIncome / (withdrawalRate / 100);
    const pessimisticCapital = retirementCapital / Math.pow(1 + pessimisticRate / 100, years);
    const optimisticCapital = retirementCapital / Math.pow(1 + optimisticRate / 100, years);

    if (![annualIncome, retirementCapital, pessimisticCapital, optimisticCapital].every(value => Number.isFinite(value) && value > 0)) {
        throw new Error('Estos valores exceden el rango de cálculo. Probá con montos o tasas menos extremos.');
    }

    return { years, annualIncome, retirementCapital, pessimisticCapital, optimisticCapital };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { calculateCoastFire };
}

if (typeof document !== 'undefined') {
    const form = document.getElementById('coastFireForm');
    const results = document.getElementById('coastResults');
    const error = document.getElementById('coastError');
    const formatMoney = value => window.FinanceUtils.formatCurrency(value);
    const formatRate = value => value.toLocaleString('es-AR', { maximumFractionDigits: 4 }) + '%';
    const display = (id, text) => { document.getElementById(id).textContent = text; };

    function updateResults() {
        const inputs = Object.fromEntries(Array.from(form.querySelectorAll('input')).map(input => [input.name, input.valueAsNumber]));

        try {
            const calculation = calculateCoastFire(inputs);
            display('tasaPesimista', `CAGR real del ${formatRate(inputs.pessimisticRate)}`);
            display('tasaOptimista', `CAGR real del ${formatRate(inputs.optimisticRate)}`);
            display('coastPesimista', formatMoney(calculation.pessimisticCapital));
            display('coastOptimista', formatMoney(calculation.optimisticCapital));
            display('anosCrecimiento', `${calculation.years} ${calculation.years === 1 ? 'año' : 'años'}`);
            display('capitalObjetivo', formatMoney(calculation.retirementCapital));
            display('ingresoAnual', formatMoney(calculation.annualIncome));
            display('coastExplicacion', calculation.years === 0
                ? 'Como te retirás a tu edad actual, no hay tiempo de crecimiento: necesitás el capital objetivo completo en ambos escenarios.'
                : `En cada escenario, el capital Coast FIRE indicado crecería hasta ${formatMoney(calculation.retirementCapital)} a tus ${inputs.retirementAge} años. Con una tasa de retiro del ${formatRate(inputs.withdrawalRate)}, ese objetivo equivale a ${formatMoney(inputs.monthlyIncome)} mensuales de hoy.`);
            results.classList.remove('hidden');
            error.classList.add('hidden');
            error.textContent = '';
        } catch (validationError) {
            // Ocultar resultados anteriores para no atribuirlos a entradas inválidas.
            results.classList.add('hidden');
            error.textContent = validationError.message;
            error.classList.remove('hidden');
        }
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        updateResults();
        if (!results.classList.contains('hidden') && window.matchMedia('(max-width: 960px)').matches) {
            results.focus({ preventScroll: true });
            results.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
        }
    });
    form.addEventListener('input', updateResults);
    updateResults();
}
