# Verificación de Arquitectura del Dinero

Sitio estático, sin compilación para funcionar. La suite de pruebas requiere Node.js 22 o superior.

## Suite E2E automática

Desde la raíz de este repositorio:

```powershell
npm ci
npx playwright install chromium
npm test
```

`npm test` ejecuta las 6 pruebas unitarias y los 48 escenarios E2E en Chromium de escritorio y móvil (96 ejecuciones). Playwright inicia y detiene automáticamente un servidor local exclusivo en el puerto 4173. No hace falta iniciar Python ni usar el servidor de desarrollo abierto.

Las pruebas de navegador están en `tests/e2e/`, separadas por herramienta. Cubren cálculos con resultados conocidos, límites y entradas inválidas, corrección de errores, recalculado, gráficos reales, navegación, filtros y búsqueda. También prueban el catálogo sin JavaScript, teclado, movimiento reducido y fallos de carga de Chart.js.

La biblioteca Chart.js real se sirve desde la dependencia local fijada en 4.4.0, la misma versión usada por las páginas; no se reemplaza su motor por un simulacro. Las fuentes externas se omiten. Las pruebas no navegan ni escriben en servicios externos, y cada caso usa un contexto de navegador nuevo.

Comandos útiles:

```powershell
npm run test:unit
npm run test:e2e
npm run test:e2e:ui
npx playwright test tests/e2e/retiro.spec.js --project=chromium-desktop
npm run test:e2e:report
```

El reporte HTML queda en `output/playwright/report/`. Si falla una prueba, se guardan captura, contexto y traza en `output/playwright/results/`. Estos archivos no se versionan. Las pruebas se ejecutan manualmente en el equipo local, sin workflows de GitHub Actions para tests.

La suite incluye la regresión de empate en comprar/alquilar: ambos patrimonios iguales deben mostrar «Empate», incluso si ambos son cero, sin porcentajes NaN.

La calculadora avanzada del repositorio vecino `inversioninterescompuesto` tiene su propia suite y configuración; este repositorio no requiere que esté clonada para ejecutar sus pruebas.

## Ejecutar localmente

Desde la raíz del proyecto:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:8765/`. Los estilos y scripts se versionan en sus enlaces para evitar que la caché mezcle la interfaz anterior con la nueva.

## Pruebas automáticas del cálculo Coast FIRE

```powershell
node --test tests/coast-fire.test.js
```

Seis pruebas cubren:

- Capital de retiro y los dos capitales Coast FIRE, verificando que lleguen al objetivo sin aportes.
- Modificación del monto mensual y la tasa de retiro.
- Retiro a la edad actual, sin período de crecimiento.
- CAGR nulos, negativos e iguales.
- Datos incompletos, edades inválidas y escenarios incoherentes.
- Desborde del rango numérico.

## Recorridos verificados en navegador

Pruebas realizadas con Playwright en Chromium. En la portada y las seis herramientas se verificaron anchos de 320, 375, 768 y 1440 píxeles, sin desplazamiento horizontal.

| Página | Comprobación | Resultado |
| --- | --- | --- |
| Inicio | 9 tarjetas, filtros por objetivo, búsqueda combinada y sin tildes, estado vacío y restablecimiento | Correcto |
| Inicio → Coast FIRE | Acceso desde navegación, destacado y catálogo; navegación real desde la tarjeta | Correcto |
| Coast FIRE | Valores iniciales, edades inválidas, retiro inmediato, actualización automática y foco en resultados al calcular en móvil | Correcto |
| Comprar o alquilar | Resumen primero, desglose desplegable, anticipo inválido, corrección del error y aviso de resultados anteriores | Correcto |
| Conversor de inflación | Conversión ARS/USD, validación de años y recuperación después del error | Correcto |
| Interés compuesto | Cálculo inicial y capital/aportes en cero, sin porcentajes NaN | Correcto |
| Retiro | Objetivo de $60.000.000 para $200.000 mensuales al 4%, tasa cero bloqueada y gráfico dibujado | Correcto |
| Inflación | Cambio automático de región/tipo; acumulada total consistente entre vistas | Correcto |
| Gráficos | Bloqueo deliberado de Chart.js: mensaje alternativo y resultados numéricos disponibles | Correcto |
| 404 | Página coherente con el diseño y regreso al inicio | Correcto |

## Accesibilidad y estructura

- Primer Tab permite saltar al contenido y Enter mueve el foco al contenido principal.
- La preferencia de movimiento reducido desactiva el desplazamiento animado.
- Las 9 herramientas permanecen visibles sin JavaScript; los filtros se muestran cuando están disponibles.
- Validación estática de las 8 páginas: un h1 por página, IDs únicos, campos etiquetados, referencias ARIA y destinos locales existentes.
- Comprobación de sintaxis de todos los JavaScript y `git diff --check` sin errores.

Esta revisión no equivale a una certificación WCAG ni cubre otros navegadores, dispositivos físicos o las aplicaciones externas enlazadas.

## Antes de publicar cambios futuros

1. Repetir las pruebas de Coast FIRE si cambia su cálculo.
2. Recorrer las páginas modificadas en escritorio y móvil; calcular, editar y recalcular.
3. Verificar navegación por teclado y ausencia de errores de ejecución.
4. Mantener visible el período de las series históricas; actualizarlo si se agregan datos.
5. Actualizar la versión de los recursos CSS/JS modificados para invalidar la caché.
