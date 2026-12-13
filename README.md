# 🏗️ Arquitectura del Dinero

**Diseñá, medí y optimizá tu sistema financiero personal**

Sitio web estático tipo hub que centraliza herramientas de finanzas personales, explicando el concepto de Arquitectura del Dinero y ofreciendo accesos claros a cada herramienta educativa.

## 🎯 Concepto

> **El dinero no se administra: se diseña.**

Arquitectura del Dinero propone tratar las finanzas personales como un sistema: con estructura, métricas, simulaciones y decisiones conscientes.

## Experiencia de uso

- Portada con catálogo de 9 herramientas, búsqueda que admite texto sin tildes y filtros por objetivo.
- Coast FIRE accesible desde la navegación principal, el destacado de la portada y su tarjeta del catálogo.
- Diseño compartido en las 6 herramientas internas: formularios adaptables, foco visible y enlaces para seguir explorando.
- Mensajes de validación junto a los campos y aviso cuando los resultados necesitan recalcularse.
- Navegación por teclado, acceso directo al contenido y respeto por la preferencia de movimiento reducido.
- El catálogo funciona sin JavaScript. Si no carga Chart.js, se conservan los resultados numéricos.

Las herramientas externas mantienen sus destinos y se identifican con ↗; abren en otra pestaña.
Las series históricas locales abarcan 2014–2024 y muestran explícitamente ese período.
La validación del rediseño está detallada en `TESTING.md`.

## Pruebas automatizadas

```powershell
npm ci
npx playwright install chromium
npm test
```

Incluye 6 pruebas unitarias y 96 ejecuciones E2E en escritorio y móvil para las seis herramientas internas y la navegación. Las pruebas se ejecutan manualmente; el servidor de pruebas arranca automáticamente al iniciarlas. Reportes: `npm run test:e2e:report`. Cobertura y comandos en [TESTING.md](TESTING.md).

## 🧰 Herramientas incluidas

### 1. 💰 Plata Mía ⭐
**Herramienta principal** - Gestión completa de finanzas personales
- Sistema integral de Arquitectura del Dinero
- Sin conexión a bancos - Privacidad total
- Input manual = conciencia financiera
- **[Visitar Plata Mía](https://web.platamia.com.ar)**

### 2. 📈 Cálculo de Inversión - Interés Compuesto
Simulá cómo crece una inversión en el tiempo considerando:
- Capital inicial
- Aportes mensuales
- Tasa de interés anual
- Visualización gráfica del crecimiento

### 3. 🎯 Cálculo de Retiro
Estimá cuánto capital necesitás para retirarte:
- Gasto mensual deseado
- Tasa de retiro y rendimiento
- Proyección de años de cobertura
- Ajuste por inflación

### 4. 🏠 ¿Compro o alquilo?
Comparación financiera entre:
- Comprar una propiedad
- Alquilar e invertir la diferencia
- Análisis a largo plazo con gráficos

### 5. 📊 Inflación - Visualización histórica
Visualizá la inflación a lo largo del tiempo:
- Datos históricos Argentina, USA, Global
- Inflación anual vs acumulada
- Entendé la pérdida de poder adquisitivo

### 6. 💱 Conversor de Inflación
Convertí valores del pasado a precios actuales:
- Soporta pesos argentinos (ARS) y dólares (USD)
- Calculá inflación acumulada entre años
- Visualizá el impacto real de la inflación

### 🌱 Coast FIRE
Calculá cuánto capital necesitás tener invertido hoy para llegar a tu retiro sin nuevos aportes:
- Jubilación mensual deseada y tasa de retiro anual editable (4% por defecto).
- Edad actual y edad de retiro.
- CAGR real pesimista y optimista editables (6% y 8% por defecto).
- Dos capitales Coast FIRE y el capital objetivo al retirarte, en la misma moneda y a valor de hoy.
- Acceso independiente desde el inicio: `tools/coast-fire.html`.

Fórmula: `capital de retiro = ingreso mensual × 12 / (tasa de retiro / 100)`;
`Coast FIRE = capital de retiro / (1 + CAGR / 100) ^ (edad de retiro − edad actual)`.
Los CAGR deben descontar inflación, costos e impuestos. Se supone que no hay aportes ni retiros hasta jubilarse.

Pruebas del cálculo, sin dependencias: `node --test tests/coast-fire.test.js`.

## 🚀 Deploy en GitHub Pages

### Opción 1: Usar GitHub Desktop o Git CLI

1. **Crear repositorio en GitHub**
   ```bash
   # En la carpeta del proyecto
   git init
   git add .
   git commit -m "Initial commit: Arquitectura del Dinero"
   ```

2. **Conectar con GitHub**
   ```bash
   git remote add origin https://github.com/TU_USUARIO/arquitectura-del-dinero.git
   git branch -M main
   git push -u origin main
   ```

3. **Activar GitHub Pages**
   - Ve a tu repositorio en GitHub
   - Settings → Pages
   - Source: Deploy from a branch
   - Branch: main / root
   - Save

4. **Tu sitio estará disponible en:**
   ```
   https://TU_USUARIO.github.io/arquitectura-del-dinero/
   ```

### Opción 2: Cargar archivos manualmente

1. Crea un nuevo repositorio en GitHub llamado `arquitectura-del-dinero`
2. Sube todos los archivos del proyecto
3. Ve a Settings → Pages
4. Selecciona la rama `main` y carpeta `/root`
5. Guarda y espera unos minutos

## 📁 Estructura del proyecto

```
ArquitecturaDelDinero/
├── index.html              # Página principal
├── css/
│   └── styles.css          # Estilos globales
├── js/
│   └── main.js             # JavaScript principal
├── tools/                  # Herramientas individuales
│   ├── interes-compuesto.html
│   ├── retiro.html
│   ├── compro-o-alquilo.html
│   ├── inflacion.html
│   └── conversor-inflacion.html
├── assets/
│   └── icons/              # Íconos (opcional)
└── README.md               # Este archivo
```

## 🎨 Stack técnico

- **HTML5** - Estructura semántica
- **CSS3** - Diseño minimalista y responsivo
- **JavaScript (Vanilla)** - Lógica de calculadoras
- **Chart.js** - Visualizaciones y gráficos
- **GitHub Pages** - Hosting gratuito

## 🔧 Personalización

### Cambiar colores

Edita las variables CSS en `css/styles.css`:

```css
:root {
    --color-primary: #b3e5cc;    /* Verde salvia */
    --color-accent: #b3e5cc;     /* Acciones y resultados */
    --color-bg: #101b24;         /* Fondo oscuro */
    /* ... más variables */
}
```

### Actualizar datos de inflación

Los datos históricos están en cada herramienta. Para actualizarlos:
- `tools/inflacion.html` → objeto `datosInflacion`
- `tools/conversor-inflacion.html` → objeto `inflacionHistorica`

### Agregar nuevas herramientas

1. Crea un nuevo archivo en `/tools/tu-herramienta.html`
2. Usa la estructura de las herramientas existentes
3. Agrega una card en `index.html` dentro de `.tools-grid`

## 📝 Futuro (roadmap)

- [ ] Agregar más herramientas financieras
- [ ] Artículos conceptuales sobre Arquitectura del Dinero
- [ ] Dominio propio (ej: arquitecturadeldinero.com)
- [ ] Modo claro/oscuro
- [ ] Exportar resultados como PDF
- [ ] API para datos de inflación en tiempo real

## 👤 Autor

**Dario Lamy**

- [Plata Mía](https://web.platamia.com.ar)
- [GitHub](https://github.com/dariolamy)

## ⚖️ Disclaimer

Todas las herramientas son **educativas** y los resultados son **estimaciones**. 

**No constituyen asesoramiento financiero profesional.**

Para decisiones financieras importantes, consultá con un asesor certificado.

## 📄 Licencia

Este proyecto es de código abierto para fines educativos.

---

**Hecho con 🧠 + ⚙️ - Ingeniería aplicada a finanzas personales**
