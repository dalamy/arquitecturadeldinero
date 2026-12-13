// ============================================
// ARQUITECTURA DEL DINERO - JavaScript Principal
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    setupToolDirectory();
    setupCalculatorFeedback();
});

if (typeof Chart !== 'undefined') {
    Chart.defaults.font.family = "'Manrope', sans-serif";
    Chart.defaults.animation.duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300;
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
}

function setupToolDirectory() {
    const discovery = document.getElementById('toolDiscovery');
    if (!discovery) return;

    const search = document.getElementById('toolSearch');
    const cards = Array.from(document.querySelectorAll('.tool-card'));
    const buttons = Array.from(discovery.querySelectorAll('[data-filter]'));
    const count = document.getElementById('toolCount');
    const empty = document.getElementById('toolEmpty');
    const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let selected = 'todas';

    function filterTools() {
        const words = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
        let visibleCount = 0;
        cards.forEach(card => {
            const matchesCategory = selected === 'todas' || card.dataset.category.split(' ').includes(selected);
            const content = normalize(card.textContent);
            card.hidden = !matchesCategory || !words.every(word => content.includes(word));
            if (!card.hidden) visibleCount++;
        });
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === selected)));
        const category = selected === 'todas' ? '' : ` · ${buttons.find(button => button.dataset.filter === selected).textContent}`;
        count.textContent = `${visibleCount} ${visibleCount === 1 ? 'herramienta' : 'herramientas'}${category}`;
        empty.hidden = visibleCount !== 0;
    }

    buttons.forEach(button => button.addEventListener('click', () => {
        selected = button.dataset.filter;
        filterTools();
    }));
    search.addEventListener('input', filterTools);
    document.getElementById('resetFilters').addEventListener('click', () => {
        selected = 'todas';
        search.value = '';
        filterTools();
        search.focus({ preventScroll: true });
    });
    discovery.hidden = false;
    filterTools();
}

function setupCalculatorFeedback() {
    document.querySelectorAll('.calculator form:not(#coastFireForm)').forEach(form => {
        const results = document.getElementById('results');
        if (!results) return;
        const notice = document.createElement('p');
        notice.className = 'result-notice';
        notice.textContent = 'Cambiaste los datos. Volvé a calcular para actualizar estos resultados.';
        notice.hidden = true;
        notice.setAttribute('role', 'status');
        results.prepend(notice);

        form.addEventListener('input', () => {
            clearFormError(form);
            if (!results.classList.contains('hidden')) notice.hidden = false;
        });
        form.addEventListener('invalid', event => {
            event.target.setAttribute('aria-invalid', 'true');
        }, true);
        form.addEventListener('submit', () => {
            if (results.classList.contains('hidden')) return;
            notice.hidden = true;
            if (window.matchMedia('(max-width: 800px)').matches) {
                results.focus({ preventScroll: true });
                results.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
            }
        });
    });
}

function clearFormError(form) {
    const error = form.querySelector('.form-error');
    if (error) {
        error.hidden = true;
        form.querySelectorAll('[aria-describedby]').forEach(input => {
            const descriptions = input.getAttribute('aria-describedby').split(' ').filter(id => id !== error.id);
            if (descriptions.length) input.setAttribute('aria-describedby', descriptions.join(' '));
            else input.removeAttribute('aria-describedby');
        });
    }
    form.querySelectorAll('[aria-invalid="true"]').forEach(input => input.removeAttribute('aria-invalid'));
}

function showFormError(form, message, fieldId) {
    let error = form.querySelector('.form-error');
    if (!error) {
        error = document.createElement('p');
        error.className = 'form-error';
        error.id = `${form.id}Error`;
        error.setAttribute('role', 'alert');
        form.querySelector('button[type="submit"]').before(error);
    }
    error.textContent = message;
    error.hidden = false;
    document.getElementById('results')?.classList.add('hidden');
    const field = document.getElementById(fieldId);
    if (field) {
        field.setAttribute('aria-invalid', 'true');
        const descriptions = new Set((field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
        descriptions.add(error.id);
        field.setAttribute('aria-describedby', Array.from(descriptions).join(' '));
        field.focus();
    }
}

function chartAvailable(canvasId) {
    if (typeof Chart !== 'undefined') return true;
    const canvas = document.getElementById(canvasId);
    canvas.hidden = true;
    const container = canvas.parentElement;
    container.style.height = 'auto';
    if (!container.querySelector('.chart-unavailable')) {
        const message = document.createElement('p');
        message.className = 'chart-unavailable';
        message.textContent = 'No se pudo cargar el gráfico. Los resultados numéricos siguen disponibles.';
        container.append(message);
    }
    return false;
}

// ============================================
// UTILIDADES COMPARTIDAS PARA HERRAMIENTAS
// ============================================

// Formatear números como moneda
function formatCurrency(value, currency = 'ARS') {
    const symbols = {
        'ARS': '$',
        'USD': 'US$'
    };
    
    return `${symbols[currency]} ${value.toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}

// Formatear números grandes de forma legible
function formatNumber(value) {
    return value.toLocaleString('es-AR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });
}

// Calcular interés compuesto
function calculateCompoundInterest(principal, monthlyContribution, annualRate, years) {
    const monthlyRate = annualRate / 100 / 12;
    const totalMonths = years * 12;
    
    let balance = principal;
    const timeline = [{month: 0, balance: principal, contributions: 0, interest: 0}];
    
    for (let month = 1; month <= totalMonths; month++) {
        const interest = balance * monthlyRate;
        balance += interest + monthlyContribution;
        
        const totalContributions = principal + (monthlyContribution * month);
        const totalInterest = balance - totalContributions;
        
        timeline.push({
            month,
            balance,
            contributions: totalContributions,
            interest: totalInterest
        });
    }
    
    return {
        finalBalance: balance,
        totalContributions: principal + (monthlyContribution * totalMonths),
        totalInterest: balance - (principal + monthlyContribution * totalMonths),
        timeline
    };
}

// Validar inputs numéricos
function validateNumberInput(input, min = 0, max = Infinity) {
    const value = parseFloat(input.value);
    
    if (isNaN(value) || value < min || value > max) {
        input.classList.add('input-error');
        return false;
    }

    input.classList.remove('input-error');
    return true;
}

// Exportar funciones para uso en otras páginas
if (typeof window !== 'undefined') {
    window.FinanceUtils = {
        formatCurrency,
        formatNumber,
        calculateCompoundInterest,
        validateNumberInput,
        showFormError,
        clearFormError,
        chartAvailable
    };
}
