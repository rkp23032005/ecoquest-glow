# EcoQuest Glow 🌍✨

> **An eco-themed interactive web app that promotes environmental awareness through engaging UI experiences, built with reusable, type-safe React components using TypeScript for a scalable and maintainable architecture.**

[![CI Pipeline](https://github.com/your-username/ecoquest-glow/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/ecoquest-glow/actions)
![TypeScript Strict](https://img.shields.io/badge/TypeScript-Strict%20Mode-blue?logo=typescript)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?logo=tailwind-css)

---

## 📌 Executive Summary

**EcoQuest Glow** is an Indian-calibrated personal carbon footprint calculator, what-if lifestyle simulator, and gamified action platform. 

Most existing carbon footprint tools rely on Western emissions profiles (US/UK grid mixes, large gas guzzlers, high-meat baselines) and provide passive, static results. **EcoQuest Glow** bridges this gap by grounding its engine in official Indian empirical data—including the Central Electricity Authority (CEA) grid baseline, Indian transit profiles (Metro, CNG autos, electrified railways, two-wheelers), and ICMR nutritional baselines—allowing users to simulate real lifestyle changes interactively and complete verified sustainability quests that illuminate their personal **Glow Meter**.

---

## 📸 Screenshots & Previews

| Questionnaire & Live Preview | Interactive What-If Simulator |
| :---: | :---: |
| ![Questionnaire Screenshot](https://via.placeholder.com/600x340/15231c/4ade80?text=Guided+Questionnaire+%26+Live+Preview) | ![Simulator Screenshot](https://via.placeholder.com/600x340/15231c/84cc16?text=Lifestyle+Simulator+%26+Before+vs+After) |

| Results & Benchmark Breakdown | Quest Board & Glow Meter |
| :---: | :---: |
| ![Results Screenshot](https://via.placeholder.com/600x340/15231c/0ea5e9?text=Emissions+Breakdown+%26+Benchmarks) | ![Quests Screenshot](https://via.placeholder.com/600x340/15231c/f59e0b?text=Glow+Meter+%26+Action+Quests) |

---

## 🚀 Key Features

1. **Guided Multi-Step Questionnaire**:
   - 4 contextual steps: **Transport** (Metro, CNG car, EV, 2-wheeler, carpool), **Home Energy** (DISCOM monthly kWh, household size, rooftop solar, LED share), **Diet** (Vegan, Vegetarian, Eggetarian, Non-veg), and **Travel** (domestic flights, international flights, Indian Railways).
   - Real-time animated **Live Estimate Bar** showing instantaneous projections against the Indian national average.
   - **"Use average Indian household"** quick-fill button for a complete 10-second demo experience.
   - Accessible step indicators, back/next navigation, per-step schema validation, and focus management.

2. **Results & Benchmarking Engine**:
   - Animated count-up headline hero (`t CO₂e / yr`).
   - StatCard row: monthly average, daily average, top-emitting category with percentage, and trees needed to offset.
   - Interactive **BreakdownChart**: Recharts donut chart with accessible custom legend, color-coded categories, and screen-reader accessible data table view.
   - **ComparisonBar**: User vs. India Average (1.9 t), Paris 1.5°C Target (2.0 t), and Global Average (4.7 t) with methodology citations.
   - **Top 3 Reduction Opportunities**: Algorithmic ranking calculated dynamically using `applyScenario`.
   - **Download Summary**: Export options for printable PDF view, human-readable text report, and raw JSON data.

3. **What-If Lifestyle Simulator**:
   - Interactive sliders and mode toggles to test lifestyle changes (e.g., commute mode switch to Metro, WFH days, rooftop solar PV, 100% LED upgrade, meatless days, electrified train over domestic flights).
   - Live **Before vs. After** comparison with real-time `deltaKg` saved, percentage reduction badge, and categorical impact bars.
   - **Financial Estimates**: Real-world Indian cost-benefit & payback analysis (e.g. PM Surya Ghar solar subsidy payback, EV vs petrol fuel savings) with explicit assumptions.
   - **Save & Compare**: Store up to 3 custom scenarios in `localStorage` and compare them side by side.
   - **"Turn into Quests"**: Converts simulated levers into actionable `Quest` items with real calculated savings.

4. **Quests & Dynamic Glow Meter**:
   - 10 Indian-calibrated Quest templates whose `kgSavedPerCompletion` is programmatically computed from verified emission factors.
   - Custom SVG **Glow Meter** that brightens from **Ember** to **Spark**, **Glow**, **Radiant**, and **Luminous** as CO₂ savings accumulate, streaks grow, and footprints drop.
   - Respects `prefers-reduced-motion` across all SVG animations and pulsing filters.
   - Streak tracker with consecutive completion days and decay rules.
   - Impact summary: real-world physical equivalents (mature trees, petrol car km avoided, phone charges, LPG cylinders).

5. **Transparency & Methodology Portal**:
   - Plain-language explanations of all mathematical formulas.
   - Complete, searchable, and filterable table of every emission factor with direct links to primary literature (CEA, IPCC AR6, ICCT, DMRC, MoEFCC).
   - Candid documentation of assumptions and model boundaries.

---

## 🛠️ Tech Stack & Libraries

- **Core**: React 18 (TypeScript Strict Mode)
- **Styling**: Tailwind CSS (Eco palette: deep forest, leaf green, soft mint, warm sand, luminous glow) + class-based Dark Mode
- **UI Primitives**: Radix UI primitives (`@radix-ui/react-slider`, `dialog`, `dropdown-menu`, `tooltip`, `toggle-group`)
- **Visual Analytics**: Recharts (Donut charts & categorical analytics)
- **Icons**: Lucide React
- **Notifications**: Sonner
- **Testing**: Vitest + React Testing Library + `@testing-library/jest-dom`
- **Build Tool**: Vite 5 (with Rollup manual chunking for optimized code splitting)

---

## 🏗️ Architecture & Data Flow

```
src/
├── types/              # Domain models (EmissionFactor, UserHabits, Scenario, Quest)
├── data/               # Emission factors, benchmarks, quest templates, awareness facts
├── lib/                # Pure calculation engines & business logic (zero UI dependencies)
│   ├── calculations.ts     # calculateFootprint, applyScenario, compareToBenchmarks
│   ├── formatters.ts       # formatKg, formatTonnes, calculateEquivalents
│   ├── financialEstimates.ts # Indian cost-benefit & payback calculations
│   ├── opportunities.ts    # Algorithmic top 3 reduction opportunity ranker
│   ├── scenarioToQuests.ts # Simulator-to-Quests conversion engine
│   ├── glow.ts             # Glow score, level tiers (Ember -> Luminous)
│   ├── exportSummary.ts    # JSON, text, and print summary exports
│   └── validation.ts       # UserHabits validation & bounds checks
├── hooks/              # State & persistence hooks
│   ├── useLocalStorage.ts  # Versioned, corrupt-safe localStorage hook
│   ├── useFormState.ts     # Questionnaire draft, steps & validation
│   ├── useFootprint.ts     # Computed results, equivalents & storage sync
│   ├── useQuests.ts        # Quest lifecycle, streaks, and completions
│   └── useTheme.ts         # Light/dark mode with local storage persistence
├── components/
│   ├── ui/                 # Reusable primitives (Button, Card, Badge, SliderInput...)
│   ├── footprint/          # Steps, BreakdownChart, ComparisonBar, LiveEstimateBar
│   ├── simulator/          # SimulatorControls, SimulatorComparison, SavedScenariosModal
│   ├── quests/             # QuestCard
│   ├── glow/               # GlowMeter SVG
│   └── layout/             # Navbar, Footer, ThemeToggle, ErrorBoundary
├── pages/              # Code-split views (Home, Calculator, Results, Simulator, Quests, Methodology)
└── test/               # Vitest unit & component test suites (58 passing tests)
```

### Unidirectional Data Flow

```
[User Input] ──> [useFormState / SimulatorControls]
                      │
                      ▼
         [Domain Functions in /lib]
        (Pure, Immutable, Tested)
         - calculateFootprint()
         - applyScenario()
         - calculateFinancialEstimates()
                      │
                      ▼
            [Derived State Cache]
        (FootprintResult, Scenario, GlowState)
                      │
                      ▼
         [Presentation Components]
   (BreakdownChart, ComparisonBar, GlowMeter)
                      │
                      ▼
            [useLocalStorage]
      (Versioned Schema Envelope v1)
```

---

## 📐 How the Calculation Works

### 1. Transport Commute
$$\text{Emissions}_{\text{transport}} = \frac{\text{km/day} \times (\text{days/week} \times 52) \times \text{Factor}_{\text{mode}}}{\text{Occupancy}}$$
- Petrol Car (Solo): **0.155 kg CO₂e / km** (ICCT India / ARAI BS-VI)
- Two-Wheeler (Petrol): **0.048 kg CO₂e / km** (ARAI Indian Drive Cycle)
- Metro Rail: **0.022 kg CO₂e / pkm** (DMRC Sustainability Report)
- Electric Car: **0.108 kg CO₂e / km** (15 kWh/100km on national grid)
- Walking / Cycling: **0.000 kg CO₂e / km**

### 2. Home Electricity
$$\text{Emissions}_{\text{electricity}} = \left( \frac{\text{Monthly kWh} \times 12}{\text{Household Size}} \right) \times \text{Grid Intensity}$$
- National Grid Average: **0.716 kg CO₂e / kWh** (CEA CO₂ Baseline Database v19, 2023)
- Rooftop Solar PV: **-0.671 kg CO₂e / kWh offset** (displaces 0.716 grid intensity net of 0.045 amortized lifecycle solar panel production)

### 3. Food & Diet
$$\text{Emissions}_{\text{diet}} = \text{BaseDietFactor} + (\text{ExtraMeatMeals} \times 110\text{ kg})$$
- Vegan: **1,050 kg CO₂e / yr**
- Vegetarian: **1,420 kg CO₂e / yr**
- Eggetarian: **1,580 kg CO₂e / yr**
- Non-Vegetarian Base (1-2 meals/wk): **1,950 kg CO₂e / yr**
- Additional Meat Meal: **+110 kg CO₂e / yr per weekly meal** (Poore & Nemecek, Science)

### 4. Aviation & Travel
$$\text{Emissions}_{\text{travel}} = (\text{ShortHaul} \times 240) + (\text{LongHaul} \times 1150) + (\text{TrainKm} \times 0.015)$$
- Short-Haul Flight (< 1500 km): **240 kg CO₂e / one-way** (DGCA / ICAO with RFI ~1.9x)
- Long-Haul Flight (> 1500 km): **1,150 kg CO₂e / one-way** (ICAO / DEFRA)
- Indian Railways: **0.015 kg CO₂e / pkm** (>94% electrified broad-gauge network)

---

## 💡 Key Engineering Decisions

1. **Strict TypeScript & Zero `any`**:
   - `strict: true`, `noImplicitAny: true`, and `noUncheckedIndexedAccess: true` enabled in `tsconfig.json`.
   - Discriminated unions and `as const` assertions used across all domain models.
2. **Pure Functions in `/lib`**:
   - Calculation engine functions never mutate input parameters and contain zero React or DOM dependencies.
   - Tested in complete isolation with comprehensive unit tests for typical, zero, and boundary values.
3. **Versioned `localStorage` with Corruption Recovery**:
   - Stored data is wrapped in a versioned envelope `{ v: 1, data: T, savedAt: string }`.
   - Prevents crashes when schema structures evolve and safely discards corrupted or legacy JSON payloads.
4. **Code Splitting & Bundle Chunking**:
   - All route views are lazily loaded with `React.lazy()` and `<Suspense>`.
   - Rollup manual chunking isolates heavy analytics libraries (`recharts`) into `vendor-charts`, ensuring initial bundle sizes remain ultra-lightweight (< 360 kB).
5. **Accessibility-First**:
   - Full ARIA semantics (`role="progressbar"`, `role="meter"` with proper bounds and descriptions).
   - Screen-reader accessible data table alternative for all Recharts visualizations.
   - Respects `prefers-reduced-motion` for animated halos and transitions.

---

## 🚦 Local Setup & Testing

### Prerequisites
- Node.js 18+ (Node.js 20 recommended)
- npm 9+

### Installation & Development
```bash
# Clone the repository
git clone https://github.com/your-username/ecoquest-glow.git
cd ecoquest-glow

# Install dependencies
npm install

# Start development server
npm run dev
```

### Verification Scripts
```bash
# Run Vitest test suite
npm run test

# Run TypeScript strict type-checking
npm run typecheck

# Run ESLint check
npm run lint

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 🚢 Deployment Guide

### Deploying to Vercel (Recommended)
1. Fork or push this repository to GitHub.
2. Sign in to [Vercel](https://vercel.com/) and click **"Add New Project"**.
3. Select this repository. Vercel will automatically detect Vite.
4. Settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. The included [`vercel.json`](file:///e:/ecoquest-glow-main%20(1)/ecoquest-glow-main/vercel.json) handles single-page application (SPA) routing rewrites.
6. Click **Deploy**.

### Deploying to Netlify
1. Connect repository in [Netlify](https://www.netlify.com/).
2. Settings:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
3. The included [`public/_redirects`](file:///e:/ecoquest-glow-main%20(1)/ecoquest-glow-main/public/_redirects) automatically ensures `/* -> /index.html 200` rewrite behavior for client-side routing.
4. Click **Deploy Site**.

---

## ⚠️ Model Limitations & Future Roadmap

### Current Assumptions & Limitations
- **National vs. Regional Grid Mix**: Utilizes national average grid intensity (0.716 kg/kWh). Regional state DISCOM factors (e.g., thermal heavy north vs hydro/renewable south) can vary by ±15%.
- **Urban Traffic Driving Profiles**: Assumes standard BS-VI ARAI city drive cycles; extreme stop-and-go congestion in Tier-1 metros may elevate real-world fuel consumption.
- **Dietary Meat Splits**: Assumes representative 75% poultry / 25% mutton portion split in the incremental meat factor.

### Future Roadmap
- [ ] Regional DISCOM selector (dropdown for BESCOM, MSEDCL, TANGEDCO, Tata Power with exact state grid factors).
- [ ] Multi-lingual support (Hindi, Tamil, Kannada, Marathi, Bengali).
- [ ] Community leaderboard and localized neighborhood quest challenges.
- [ ] PWA offline support with service workers.

---

## 📄 License

MIT License. Designed and engineered for environmental transparency and climate awareness.
