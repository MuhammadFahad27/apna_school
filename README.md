# Apna School (اپنا اسکول) — Multi-Tenant Cloud School Platform

<p align="center">
  <img src="public/logo/logo.png" alt="Apna School Logo" width="120" height="120" style="object-fit: contain;" />
</p>

<p align="center">
  <strong>Comprehensive SaaS Platform for Modern Educational Institutions.</strong><br />
  Automate student admissions, 3-copy compliant fee vouchers, teacher & staff payroll, and daily institutional expenses on a unified cloud architecture.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.3-blue?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/TanStack_Query-v5-FF4154?logo=react-query" alt="React Query" />
  <img src="https://img.shields.io/badge/Motion-Framer-purple?logo=framer" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Languages-English%20%7C%20%D8%A7%D8%B1%D8%AF%D9%88-green" alt="i18n" />
</p>

---

## 📌 Overview

**Apna School** is an end-to-end multi-tenant SaaS application built to modernize school administration and eliminate manual paperwork. With a dedicated **Super Admin** control center, platform owners can register multiple school tenants, customize white-label branding, manage subscription tiers, and provide each school owner with an isolated, secure workspace.

---

## 🚀 Key Modules & Capabilities

### 👑 1. Central Super Admin Portal (`/super-admin`)
- Platform-wide KPI analytics (Total Schools, Active Tenants, Total Students, Active Plans).
- Register new schools with instant credential generation and automated SMTP welcome emails.
- Tenant status toggling (Active / Suspended) and tier limits (Max Students, Max Teachers).

### 🎓 2. Student Lifecycle & Admissions (`/dashboard/students`)
- Complete student profiles: Roll No, Admission No, Father details, contact numbers, and emergency information.
- Flexible filtering by class, section, status, and gender with real-time search.
- Academic session management and enrollment history.

### 🧾 3. Automated 3-Copy Fee Vouchers (`/dashboard/fee-vouchers`)
- One-click bulk fee voucher generation with custom fee heads, arrears, and late fee calculations.
- Printable compliant 3-copy vouchers (**School Copy**, **Bank Copy**, **Student Copy**) styled with dynamic school branding.

### 💼 4. Teacher & Staff Payroll Engine (`/dashboard/payroll`)
- Monthly payroll runs for teaching and administrative staff.
- Manage base salaries, allowances, deductions, and bonuses.
- Printable, professional digital payslips.

### 💰 5. Institutional Expense Ledger (`/dashboard/expenses`)
- Categorized daily expense records (Utilities, Maintenance, Supplies, Events).
- Real-time ledger summary and cashflow tracking.

### 🎨 6. Dynamic White-Label Branding
- No hardcoded school names: headers, sidebars, fee vouchers, and reports render each school's dynamic logo, code, and campus address.

### 🌐 7. Native Bilingual Experience (English & اردو)
- 1-click seamless toggle between English and Urdu.
- Automatic **RTL (Right-to-Left)** layout adaptation with typography optimized via `Noto Sans Arabic`.

### ⚡ 8. TanStack React Query Caching
- Real-time background sync and optimistic updates across all CRUD operations.
- Zero manual refresh dependency.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16 (App Router & Turbopack)](https://nextjs.org/)
- **Core Library**: [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Data Fetching & Cache**: [TanStack React Query v5](https://tanstack.com/query)
- **Animations**: [Motion (`motion/react`)](https://motion.dev/)
- **Typography**: 
  - **DM Sans** (Clean geometric UI typography)
  - **Fraunces** (Editorial display serif)
  - **Noto Sans Arabic** (Refined Urdu legibility)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Notifications**: [Sonner](https://sonner.emilkowal.ski/)

---

## 📁 Project Structure

```text
apna_school_portal/
├── app/
│   ├── layout.tsx             # Root layout, fonts, metadata & providers
│   ├── page.tsx               # SaaS marketing landing page
│   ├── login/                 # Smart unified login (Super Admin & School Staff)
│   ├── forgot-password/       # Password recovery request
│   ├── reset-password/        # Secure password reset with token
│   ├── super-admin/           # Protected Super Admin management portal
│   └── dashboard/             # School tenant operations workspace
│       ├── students/          # Student records & admissions
│       ├── classes/           # Class & section configurations
│       ├── teachers/          # Teacher registry
│       ├── staff/             # Support staff management
│       ├── fees/              # Student fee collection
│       ├── fee-vouchers/      # 3-copy voucher generation & printing
│       ├── payroll/           # Monthly pay runs & payslips
│       └── expenses/          # Expense ledger & categories
├── components/                # Reusable UI widgets, tables, modals & loaders
├── hooks/                     # Custom React Query mutation & query hooks
├── services/                  # Modular API client services
├── locales/                   # English and Urdu localization dictionaries
└── public/
    └── logo/logo.png          # Brand logo & assets
```

---

## ⚙️ Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- [pnpm](https://pnpm.io/) or `npm`

### 2. Installation
```bash
git clone https://github.com/MuhammadFahad27/apna_school.git
cd apna_school
npm install
```

### 3. Environment Configuration
Create a `.env.local` file based on `.env.example`:
```bash
cp .env.example .env.local
```

Configure your backend API URL:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚢 Production Deployment

The easiest way to deploy the portal is using the [Vercel Platform](https://vercel.com):

1. Push your code to GitHub.
2. Import the repository into Vercel.
3. Add the environment variable:
   - `NEXT_PUBLIC_BACKEND_URL`: Your deployed production backend API URL.
4. Click **Deploy**.

---

## 👨‍💻 Author & Contact

**Muhammad Fahad Ashraf**  
- **WhatsApp / Phone**: [+92 323 3323883](https://wa.me/923233323883)  
- **Email**: [fahadashraf.cs@gmail.com](mailto:fahadashraf.cs@gmail.com)  

---

<p align="center">
  © 2026 Apna School. All rights reserved.
</p>
