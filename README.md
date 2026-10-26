# Farm Dost (فارم دوست) — Smart Dairy Farm Management Portal

<p align="center">
  <img src="public/logo/main_logo.jpg" alt="Farm Dost Logo" width="96" height="96" style="border-radius: 20px;" />
</p>

<p align="center">
  <strong>Complete digital OS for modern dairy farm owners.</strong><br />
  Track daily milk yields, livestock herd health, employee payroll & salary advances (پیشگی), and daily farm expenses in real time.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.3-blue?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Motion-Framer-purple?logo=framer" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Languages-English%20%7C%20%D8%A7%D8%B1%D8%AF%D9%88-green" alt="i18n" />
</p>

---

## 📌 Overview

**Farm Dost** is designed specifically for commercial and progressive dairy farm owners. Traditional notebook registers lead to forgotten salary advances, untracked feed wastage, and lack of clarity on the true cost per liter. Farm Dost replaces paper registers with an automated, bilingual digital workspace.

---

## 🚀 Key Modules & Capabilities

### 🥛 1. Milk Production & Yield Tracking
- Record morning and evening milk quantities per cattle tag or batch.
- Track Fat percentage, Solids-Not-Fat (SNF), and quality grades (Grade A / Standard).
- Monitor bulk dispatch, customer balances, and pending receivables.

### 🐄 2. Livestock & Cattle Herd Management
- Maintain digital profiles for cows and buffaloes with tag numbers, breed pedigree, and lactation days.
- Automated tracking of artificial insemination (AI) schedules, heat detection, pregnancy confirmation, and expected calving dates.
- Vaccination schedules and medical records (FMD booster alerts, deworming cycles).

### 👥 3. Farm Staff Attendance & Payroll
- Track daily attendance of milkers, fodder handlers, and drivers.
- Manage salary advances (**پیشگی رقم**) with automated balance adjustments.
- Generate transparent monthly salary slips with food/silage allowances.

### 💰 4. 360° Dairy Expenses & Net Profit Ledger
- Track every rupee: green fodder (چارہ), concentrate (ونڈا), silage, veterinary medicines, tube-well electricity, and diesel.
- Real-time **Cost-per-Liter** calculation to maximize monthly margins.

### 📱 5. Android Mobile App (Coming Soon)
- Integrated Android phone mockup on the landing page highlighting the upcoming mobile companion app for barn-side data entry.

### 🌐 6. Native Bilingual Architecture (English & اردو)
- Full **Urdu & English** localization with 1-click switcher.
- Automatic **RTL (Right-to-Left)** layout adaptation and dedicated typography for crisp readability.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16 (App Router & Turbopack)](https://nextjs.org/)
- **Core Library**: [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animations**: [Motion (`motion/react`)](https://motion.dev/)
- **Typography**: 
  - **DM Sans** (Low-contrast geometric sans-serif for responsive screens & dense data)
  - **Noto Sans Arabic** (Refined, high-legibility Urdu typography)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Forms & Validation**: React Hook Form, Zod

---

## 📁 Project Structure

```text
farm_dost_portal/
├── app/
│   ├── layout.tsx             # Root layout, DM Sans font & i18n Provider
│   ├── globals.css            # Tailwind v4 theme tokens & typography rules
│   ├── page.tsx               # Main landing page
│   ├── favicon.ico            # Brand favicon
│   ├── icon.jpg               # App Router icon
│   └── login/
│       └── page.tsx           # Split-screen responsive authentication page
├── components/
│   ├── Navbar.tsx             # Executive dark header matching footer reflections
│   ├── Hero.tsx               # Left-aligned hero, multi-line cadence & stats
│   ├── AndroidPhoneMockup.tsx # Android device mockup with automated cow photo slider
│   ├── PhotoShowcase.tsx      # Clean dual-image operational showcase
│   ├── FeatureGrid.tsx        # Core dairy module cards with motion reveals
│   ├── InteractivePreview.tsx # Live interactive tabs (Milk, Cattle, Staff, Expenses)
│   ├── ComparisonSection.tsx  # Traditional Register vs. Farm Dost digital clarity
│   ├── Testimonials.tsx       # Real dairy farm manager testimonials
│   ├── CtaSection.tsx         # Pre-footer banner with dairy background blend
│   ├── Footer.tsx             # Midnight slate footer with language switcher & links
│   └── LanguageToggle.tsx     # English / اردو button pill switcher
├── locales/
│   ├── english.json           # Scalable translation keys for all modules
│   └── urdu.json              # Authentic Urdu dairy terminology
├── lib/
│   ├── i18n.tsx               # Translation context, RTL sync & localStorage persistence
│   └── utils.ts              # Styling utilities
└── public/
    ├── logo/
    │   └── main_logo.jpg      # Official Farm Dost brand logo
    └── landing_page/
        ├── image_1.jpg        # Milking barn herd photograph
        └── images_2.jpg       # Silage and feeding nutrition photograph
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18.18+ or Node.js 20+
- npm, pnpm, or yarn

### Installation

1. Navigate to the portal directory:
   ```bash
   cd farm_dost_portal
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   pnpm install
   ```

3. Launch the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser:
   - **Landing Page**: `http://localhost:3000`
   - **Sign In / Portal Access**: `http://localhost:3000/login`

---

## 🌍 Localization Guide

Translations are managed cleanly through JSON dictionaries:
- `locales/english.json`
- `locales/urdu.json`

To add a new key, insert it into both files under the relevant namespace:
```json
// locales/english.json
{
  "newModule": {
    "title": "Breeding Calendar"
  }
}

// locales/urdu.json
{
  "newModule": {
    "title": "نسل کشی کا کیلنڈر"
  }
}
```
Access anywhere in components using the `useTranslation` hook:
```tsx
const { t } = useTranslation();
<h1>{t("newModule.title")}</h1>
```

---

## 🛣️ Roadmap

- [x] High-converting modern Landing Page with left-aligned hero
- [x] Android phone mockup with animated cow image slider
- [x] Dual-language English and Urdu localization with RTL support
- [x] Responsive split-screen Sign In page
- [ ] Backend REST API / tRPC integration
- [ ] Daily Milking Entry & Bulk Customer Billing Ledger
- [ ] Livestock Insemination & Calving Cycle Prediction Engine
- [ ] Staff Attendance & Salary Advances WhatsApp Notification Slips
- [ ] Native Android (Kotlin/React Native) companion app

---

## 📄 License

Copyright © 2026 Farm Dost Technologies. All rights reserved.
