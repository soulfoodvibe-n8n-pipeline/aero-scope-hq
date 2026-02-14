# AeroScopeHQ 🚀

**Florida Roofing Intelligence Platform**

Instant, insurance-grade roof measurements with Florida code compliance built-in. Powered by Google Solar API, 3D visualization, and AI-driven insights.

---

## 🎯 Competitive Differentiators

### A. Obra Precision Engine
Historical weather damage analysis with **Damage Probability Scores** that Roofr lacks.
- NOAA Storm Events Database integration
- Hurricane, hail, and wind storm tracking
- Persuasive data-driven insights

### B. Performance-First UI  
Instant load times (<1.5s) vs EagleView's ~5s lag.
- Server/Client Component architecture (Next.js 15)
- Edge Functions for <100ms Solar API latency
- 3D viewer with Draco compression

### C. Agentic Proposal Generation
AI-powered persuasive proposals with local Florida statistics.
- Ollama (local) + Claude (cloud) hybrid approach
- Data-driven urgency: roof age, damage score, weather history
- Example: *"85% of roofs fail after year 15 due to UV exposure"*

---

## 🏗️ Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (Neomorphic/Dark theme)
- **3D Engine**: Three.js, @react-three/fiber, @react-three/drei
- **State**: Zustand (client), React Server Components (server)
- **Database**: Supabase (Postgres + Auth + Storage)
- **APIs**: Google Solar API, Google Maps API, NOAA Weather
- **AI**: Ollama (local), OpenAI/Claude (cloud)
- **Animation**: Framer Motion

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Google Cloud account (Solar API, Maps API)
- Supabase account
- (Optional) Ollama for local AI

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Add your API keys to .env.local
# - NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
# - NEXT_PUBLIC_GOOGLE_SOLAR_API_KEY
# - NEXT_PUBLIC_SUPABASE_URL
# - NEXT_PUBLIC_SUPABASE_ANON_KEY

# Run development server
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) to see the neomorphic Florida theme in action.

> **Note**: AeroScopeHQ runs on port **3001** to avoid conflicts with other projects (Ask Janai uses 3000).

---

## 📁 Project Structure

```
AeroScopeHQ/
├── app/
│   ├── globals.css          # Neomorphic Florida theme (Tailwind v4)
│   ├── layout.tsx            # Root layout with fonts
│   ├── page.tsx              # Homepage showcasing Superpowers
│   ├── dashboard/            # User dashboard
│   └── property/[id]/        # Property detail with 3D viewer
├── components/
│   ├── 3d/                   # Three.js components
│   ├── damage-score/         # Obra Precision Engine UI
│   ├── reports/              # Agentic Proposal Generator
│   └── ...
├── lib/
│   ├── api/                  # API clients (Solar, Weather, Supabase)
│   ├── ai/                   # Proposal generation logic
│   ├── design-system/        # Reusable components
│   └── utils/                # Helpers (measurements, FL codes)
├── data/
│   └── wind-zones.json       # Florida wind zone mapping
├── docs/
│   └── plans/                # Design docs, gap analysis
├── antigravity.config.json   # Agent orchestration config
└── package.json
```

---

## 🤖 Agent Orchestration

This project uses **three specialized agents**:

### Lead Architect Agent
**Skills**: Brainstorming Planning, Agentation  
**Responsibilities**: System architecture, API integration, testing strategy

### UI/UX Agent  
**Skills**: UI/UX Pro Max, Tailwind Design System, Performance Optimization  
**Responsibilities**: Design system, component library, 3D viewer, performance

### Technical Writer Agent
**Skills**: Writing Clearly & Concisely  
**Responsibilities**: Legal docs, insurance reports, compliance checklists

---

## 🎨 Design System

### Neomorphic Florida Theme
- **Ocean Blue** (#0077be): Primary actions, links
- **Sunset Orange** (#ff4e50): Accents, CTAs
- **Palm Green** (#228b22): Success states
- **Dark Background** (#121212): Base surface
- **Soft Shadows**: Neomorphic depth (8px/16px)

### Component Classes
```css
.neo-card        /* Neomorphic card with soft shadows */
.neo-button      /* Interactive button with hover lift */
.neo-input       /* Inset input field */
.glass-card      /* Glassmorphism with backdrop blur */
.hud-panel       /* Command center style panel */
.damage-gauge    /* Circular damage score display */
```

---

## 📊 Database Schema

### Core Tables
- `properties` - Property data with lat/lng, county, wind zone
- `measurements` - Roof geometry and calculations
- `solar_analysis` - Google Solar API responses (cached 90 days)
- `compliance_checks` - Florida code requirements

### Superpower Tables
- `weather_events` - Historical storms (Obra Precision Engine)
- `damage_scores` - Calculated damage probability
- `ai_proposals` - Generated proposals with context
- `florida_statistics` - Local roofing stats for persuasion

---

## 🔑 Environment Variables

See `.env.example` for all required variables:

- **Google APIs**: Maps, Solar
- **Supabase**: URL, Anon Key, Service Role Key
- **Weather APIs**: NOAA, Weather Underground
- **AI Models**: OpenAI, Anthropic, Ollama

---

## 🧪 Testing

```bash
# Unit tests
npm run test:unit

# Component tests
npm run test:components

# E2E tests
npm run test:e2e

# Performance benchmarks
npm run test:perf
```

---

## 📈 Performance Targets

- **LCP**: < 3 seconds
- **FID**: < 100ms
- **CLS**: < 0.1
- **3D Viewer**: 60fps desktop, 30fps mobile
- **Lighthouse Score**: > 90 (all categories)

---

## 🏛️ Florida Code Compliance

### Supported Standards
- **FBC 8th Edition** (2023/2026)
- **ASCE 7-22** (Wind load calculations)
- **IBC 2024** (International Building Code)

### Features
- Wind zone determination by county
- Uplift resistance calculations
- Material requirements (HVHZ, Wind-Borne Debris)
- Interactive compliance checklist

---

## 📝 Documentation

- [Design Document](./docs/plans/2026-02-14-aeroscopehq-design.md)
- [Gap Analysis](./docs/plans/gap-analysis.md)
- [Setup Workflow](./.agent/workflows/setup-project.md)

---

## 🚢 Deployment

### Vercel (Recommended)
```bash
npm run build
vercel deploy
```

### Environment Setup
1. Add all environment variables in Vercel dashboard
2. Enable Edge Functions for Solar API routes
3. Configure Supabase connection
4. Set up Vercel KV for caching

---

## 📄 License

Private - All Rights Reserved

---

## 🙏 Acknowledgments

Built with:
- [Next.js 15](https://nextjs.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Three.js](https://threejs.org/)
- [Google Solar API](https://developers.google.com/maps/documentation/solar)
- [Supabase](https://supabase.com/)
- Skills from [skills.sh](https://skills.sh/)

---

**AeroScopeHQ** - Redefining roofing intelligence for Florida 🌴⚡
