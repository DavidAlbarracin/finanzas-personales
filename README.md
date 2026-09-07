# Finanzas Personales

> Plataforma financiera *local-first* para control de liquidez, gestión patrimonial y análisis de inversiones fijas. Privacidad absoluta, sin suscripciones y sin enviar tus datos a la nube.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react)](https://react.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-local-003b57?logo=sqlite)](https://sqlite.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker)](docker-compose.yml)

---

## 💡 El Problema y la Propuesta de Ingeniería

La mayoría de plataformas de finanzas personales exigen sincronizar credenciales bancarias en la nube o almacenar registros patrimoniales confidenciales en servidores de terceros bajo modelos de suscripción recurrente.

**Finanzas Personales** adopta una arquitectura estrictamente **local-first**:
- **Soberanía de Datos:** Todos tus activos, balances, presupuestos e inversiones se procesan y almacenan en un archivo SQLite local (`prisma/dev.db`).
- **Cero Telemetría:** La aplicación no incluye rastreadores, analíticas invasivas ni dependencias de APIs en la nube.
- **Rigor Financiero:** Incluye un motor de cálculo matemático preciso para inversiones a término fijo (CDTs) con tasas efectivas anuales (E.A.) y deducción fiscal tributaria.
- **Despliegue Flexible:** Funciona tanto en modo desarrollo ligero como en un contenedor Docker aislado y reproducible en un comando.

---

## ✨ Módulos y Lógica de Negocio

### 1. 📊 Dashboard Patrimonial
- Métricas en tiempo real de **Patrimonio Neto (Net Worth)**, activos líquidos y capital invertido.
- Gráficos interactivos de flujo de caja (ingresos vs. gastos) y desglose por categorías mediante **Recharts**.
- Alertas de presupuestos en riesgo y vencimientos próximos de inversiones.

### 2. 💳 Cuentas y Liquidez
- Clasificación de cuentas por tipología: `CASH`, `BANK`, `CREDIT_CARD` e `INVESTMENT`.
- Balance consolidado con soporte multimoneda (COP, USD, EUR) y factor de conversión de divisa base.

### 3. 💸 Transacciones y Transferencias
- Registro granular de ingresos, egresos y **transferencias entre cuentas propias** con consistencia transaccional.
- Tipado estricto por categoría con iconos dinámicos y paleta de colores personalizable.

### 4. 🎯 Presupuestos Dinámicos
- Definición de límites mensuales de gasto por categoría.
- Monitoreo porcentual de consumo con alertas visuales automáticas ante umbrales de sobregiro.

### 5. 📈 Motor Financiero de CDTs e Inversiones
Módulo especializado para modelar certificados de depósito a término y activos de renta fija:
- **Cálculo de Interés Bruto:** Proyección exacta en base a días corridos y Tasa Efectiva Anual:
  $$\text{Interés Bruto} = \text{Monto Principal} \times \left( (1 + \text{Tasa E.A.})^{\frac{\text{Días}}{365}} - 1 \right)$$
- **Deducción Fiscal Automática:** Cálculo de Retención en la Fuente sobre los rendimientos generados (4.0% por defecto configurable).
- **Proyección de Retorno Neto:** Cálculo del capital neto a recibir al vencimiento y seguimiento del ciclo de vida (`ACTIVE` vs. `MATURED`).

### 6. 🔁 Transacciones Recurrentes
- Programación de gastos fijos, nóminas y pagos periódicos (frecuencias diaria, semanal, mensual o anual) con fechas automáticas de próxima ejecución.

---

## 🚀 Arquitectura y Tecnologías

| Capa | Tecnología | Justificación Técnica |
| :--- | :--- | :--- |
| **Framework Fullstack** | [Next.js 16](https://nextjs.org/) (App Router) | Servidor unificado: endpoints REST en `/api/*` y renderizado reactivo en el mismo proceso. |
| **Biblioteca UI** | [React 19](https://react.dev/) + [Tailwind CSS v4](https://tailwindcss.com/) | Interfaces fluidas y diseño responsivo sin sobrecarga de estilos en tiempo de ejecución. |
| **Capa de Datos & ORM** | [Prisma v7](https://www.prisma.io/) | Tipado estático de punta a punta, esquemas declarativos y migraciones estructuradas. |
| **Motor de Base de Datos** | [Better-SQLite3](https://github.com/WiseLibs/better-sqlite3) | Acceso síncrono ultra-rápido en memoria/disco local sin necesidad de administrar un servicio DBMS externo. |
| **Visualización** | [Recharts](https://recharts.org/) | Gráficos reactivos SVG optimizados para análisis financiero. |
| **Contenedorización** | [Docker](https://www.docker.com/) | Build multi-etapa ligero sobre `node:24-slim` para despliegue aislado. |

---

## 🛠️ Inicio Rápido (Quickstart)

### Requisitos Previos
- **Node.js**: v20 o superior
- **npm**: v9 o superior (o pnpm / yarn)

### Instalación Local

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/DavidAlbarracin/finanzas-personales.git
   cd finanzas-personales
   ```

2. **Instalar dependencias:**
   ```bash
   npm ci
   ```

3. **Configurar el entorno:**
   ```bash
   cp .env.example .env
   ```

4. **Inicializar la base de datos local (Prisma):**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---

## 🐳 Despliegue con Docker

Para correr la aplicación aislada en un contenedor sin necesidad de configurar Node.js local:

```bash
# Construir y levantar el contenedor en segundo plano
docker compose up -d
```

- La aplicación estará disponible en **[http://localhost:8585](http://localhost:8585)**.
- El archivo de base de datos se almacena en el volumen local `./prisma/dev.db`, asegurando la persistencia de tus datos entre reinicios del contenedor.

Para detener el servicio:
```bash
docker compose down
```

---

## 🗄️ Gestión y Exploración de Base de Datos

Prisma ofrece una interfaz gráfica para inspeccionar y editar las tablas directamente:

```bash
npx prisma studio
```
Abre automáticamente [http://localhost:5555](http://localhost:5555) con el explorador interactivo de tus registros.

---

## 📁 Estructura del Proyecto

```text
finanzas-personales/
├── docker-compose.yml       # Orquestación del contenedor y mapeo de puertos
├── Dockerfile               # Build multi-etapa optimizado para producción
├── prisma/
│   ├── schema.prisma        # Modelo relacional de entidades (Account, CDT, Budget, etc.)
│   └── dev.db               # Base de datos SQLite local (creada en tiempo de ejecución)
├── src/
│   ├── app/
│   │   ├── api/             # Endpoints REST del backend (App Router)
│   │   │   ├── accounts/    # CRUD de cuentas bancarias y liquidez
│   │   │   ├── budgets/     # Gestión de presupuestos mensuales
│   │   │   ├── cdts/        # Motor de cálculo y seguimiento de CDTs
│   │   │   ├── categories/  # Catálogo de categorías
│   │   │   ├── recurring/   # Procesamiento de transacciones periódicas
│   │   │   ├── settings/    # Reseteo e importación de datos
│   │   │   └── transactions/# Registro y balance de transacciones
│   │   ├── layout.tsx       # Layout raíz con configuración de fuentes
│   │   └── page.tsx         # Punto de entrada de la UI
│   ├── components/          # Vistas modulares de la aplicación
│   │   ├── DashboardView.tsx
│   │   ├── AccountsView.tsx
│   │   ├── TransactionsView.tsx
│   │   ├── BudgetsView.tsx
│   │   ├── CDTsView.tsx
│   │   └── RecurringView.tsx
│   ├── context/             # Estado global de la aplicación (AppContext)
│   └── lib/                 # Instancia cliente de Prisma y utilidades
└── package.json             # Scripts y dependencias del proyecto
```

---

## 🔒 Seguridad y Privacidad

Tu información financiera nunca sale de tu equipo. Para conocer los detalles de seguridad y el canal de reporte responsable de vulnerabilidades, consulta [SECURITY.md](SECURITY.md).

---

## 🤝 Contribución

Las contribuciones que respeten la arquitectura *local-first* y las buenas prácticas son bienvenidas. Revisa las directrices completas en [CONTRIBUTING.md](CONTRIBUTING.md).

---

## 📄 Licencia

Este proyecto está bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.
