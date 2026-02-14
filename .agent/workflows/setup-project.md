---
description: Initialize AeroScopeHQ with agent orchestration
---

# AeroScopeHQ Project Setup Workflow

## Agent Roles & Skills Assignment

### Lead Architect Agent
**Skills**: Brainstorming Planning, Agentation
**Responsibilities**:
1. System architecture design
2. Agent task delegation
3. Technical specification creation
4. Integration strategy

### UI/UX Agent
**Skills**: UI/UX Pro Max, Tailwind Design System, Performance Optimization
**Responsibilities**:
1. Design system generation
2. Component development
3. Performance optimization
4. Accessibility compliance

### Technical Writer Agent
**Skills**: Writing Clearly and Concisely, Writing Skills
**Responsibilities**:
1. Legal documentation
2. Insurance-grade reports
3. User guides
4. API documentation

## Setup Steps

// turbo-all

1. Initialize Next.js 15 project
```bash
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*"
```

2. Install core dependencies
```bash
npm install three @react-three/fiber @react-three/drei zustand framer-motion
npm install @googlemaps/js-api-loader
npm install @supabase/supabase-js
npm install -D @types/three
```

3. Install UI/UX Pro Max skill
```bash
npx skills add https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ui-ux-pro-max
```

4. Install Tailwind Design System skill
```bash
npx skills add https://skills.sh/wshobson/agents/tailwind-design-system
```

5. Install Brainstorming skill
```bash
npx skills add https://skills.sh/obra/superpowers/brainstorming
```

6. Install Agentation skill
```bash
npx skills add https://skills.sh/benjitaylor/agentation
```

7. Install Supabase best practices skill
```bash
npx skills add https://skills.sh/supabase/agent-skills/supabase-postgres-best-practices
```

8. Install TDD skill
```bash
npx skills add https://skills.sh/obra/superpowers/test-driven-development
```

9. Generate design system
```bash
python3 skills/ui-ux-pro-max/scripts/search.py "roofing saas dashboard professional dark neomorphic florida" --design-system --persist -p "AeroScopeHQ"
```

10. Create project structure
```bash
mkdir -p app/dashboard app/property components/3d components/reports lib/api lib/design-system lib/store data
```
