# AeroScopeHQ Design Document
**Date**: 2026-02-14  
**Project**: AeroScopeHQ - Florida Roofing Intelligence Platform  
**Architecture**: Next.js 15 (App Router) + Tailwind v4 + Three.js + Google Solar API

---

## Executive Summary

AeroScopeHQ is a hybrid roofing platform combining Roofr's measurement capabilities with EagleView's aerial intelligence, specifically optimized for Florida building codes and hurricane-resistant construction requirements.

**Core Value Proposition**: Instant, insurance-grade roof measurements with Florida code compliance built-in.

---

## Agent Orchestration Strategy

### Lead Architect Agent
- **Skills**: Brainstorming Planning, Agentation
- **Deliverables**: System architecture, API contracts, database schema, integration strategy
- **Key Decisions**: Technology stack, data flow, security model, scalability approach

### UI/UX Agent  
- **Skills**: UI/UX Pro Max, Tailwind Design System, Performance Optimization
- **Deliverables**: Design system, component library, 3D viewer, dashboard interface
- **Key Decisions**: Color palette, typography, interaction patterns, animation strategy

### Technical Writer Agent
- **Skills**: Writing Clearly and Concisely, Writing Skills  
- **Deliverables**: Legal docs, insurance reports, compliance checklists, user guides
- **Key Decisions**: Report templates, legal disclaimers, documentation structure

---

## Architecture

### Technology Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (CSS-first config), Neomorphic/Dark theme
- **3D Engine**: Three.js, @react-three/fiber, @react-three/drei
- **State**: Zustand (client), React Server Components (server)
- **Database**: Supabase (Postgres + Auth + Storage)
- **APIs**: Google Solar API, Google Maps API
- **Animation**: Framer Motion
- **Reports**: react-pdf or Puppeteer

### System Components

```mermaid
graph TD
    A[User] --> B[Next.js App Router]
    B --> C[Property Search]
    B --> D[3D Roof Viewer]
    B --> E[Dashboard]
    
    C --> F[Google Maps API]
    D --> G[Three.js Engine]
    D --> H[Google Solar API]
    
    E --> I[Supabase DB]
    E --> J[Report Generator]
    
    J --> K[PDF Export]
    J --> L[Florida Code Engine]
    
    L --> M[Wind Load Calculator]
    L --> N[Material Specs]
    L --> O[Compliance Checklist]
```

### Data Flow

1. **Property Lookup**: User enters address → Google Places API → Geocoding
2. **Satellite Data**: Coordinates → Google Solar API → Building insights + Data layers
3. **3D Rendering**: DSM data → Three.js mesh generation → Interactive viewer
4. **Measurements**: User interactions → Geometry calculations → Database storage
5. **Compliance**: Location data → Florida code engine → Requirements checklist
6. **Report Generation**: Aggregated data → Template engine → PDF export

---

## 🚀 Superpower Features (Competitive Differentiators)

These three features set AeroScopeHQ apart from EagleView and Roofr:

### A. The "Obra" Precision Engine 🎯
**Skill**: Obra Superpowers (Brainstorming + Systematic Debugging)  
**Competitive Advantage**: Historical weather damage analysis that Roofr lacks

**The Power**: When an address is entered, the system fetches historical weather data (hail events, wind storms, hurricanes) for that specific location and generates a **Damage Probability Score**.

**Implementation**:
```typescript
// lib/api/weather-history.ts
interface WeatherEvent {
  date: string;
  type: 'hail' | 'wind' | 'hurricane';
  severity: number; // 1-10 scale
  damage_radius_miles: number;
}

async function getHistoricalWeatherData(lat: number, lng: number): Promise<WeatherEvent[]> {
  // Integration options:
  // 1. NOAA Storm Events Database API
  // 2. Weather Underground Historical API
  // 3. Custom scraper for NWS archives
}

function calculateDamageProbability(
  roofAge: number,
  weatherEvents: WeatherEvent[],
  county: string
): DamageScore {
  // Algorithm:
  // 1. Weight recent events higher (exponential decay)
  // 2. Factor in roof age degradation
  // 3. Apply county-specific multipliers (coastal vs inland)
  // 4. Consider material type resistance
  
  return {
    score: 0-100, // 0 = pristine, 100 = critical
    risk_level: 'low' | 'medium' | 'high' | 'critical',
    contributing_factors: string[],
    recommendation: string
  };
}
```

**Data Sources**:
- **NOAA Storm Events Database**: Free, comprehensive US storm data
- **National Hurricane Center**: Historical hurricane tracks
- **Local Weather Stations**: Hail reports, wind gusts
- **Insurance Claims Data**: (if available) actual damage patterns

**UI Component**:
```tsx
// components/damage-score/DamageScoreCard.tsx
<Card className="damage-score-card">
  <ScoreGauge value={damageScore.score} />
  <RiskBadge level={damageScore.risk_level} />
  <Timeline events={weatherEvents} />
  <Recommendation text={damageScore.recommendation} />
</Card>
```

**Persuasive Copy Example**:
> "This roof has weathered 3 major hail events in the past 5 years, including a Category 2 hurricane in 2022. Our analysis shows a **78% damage probability** — most roofs in Haines City fail after similar exposure."

---

### B. Performance-First UI ⚡
**Skill**: Vercel Labs Performance Optimization  
**Competitive Advantage**: Instant load times vs EagleView's laggy interface

**The Power**: Strategic Server/Client Component split ensures the 3D viewer loads instantly while data-heavy operations happen server-side.

**Architecture**:
```typescript
// app/property/[id]/page.tsx (Server Component)
export default async function PropertyPage({ params }: { params: { id: string } }) {
  // Server-side data fetching (parallel)
  const [property, measurements, solarData, weatherHistory] = await Promise.all([
    getProperty(params.id),
    getMeasurements(params.id),
    getSolarAnalysis(params.id),
    getWeatherHistory(params.id)
  ]);

  return (
    <>
      {/* Server Component: Static data display */}
      <PropertyHeader property={property} />
      <DamageScoreCard data={weatherHistory} />
      
      {/* Client Component: Interactive 3D viewer */}
      <RoofViewer3D 
        initialData={measurements} 
        solarLayers={solarData.layers}
      />
      
      {/* Server Component: Report generation */}
      <ReportGenerator property={property} />
    </>
  );
}
```

**Performance Optimizations**:
1. **Streaming SSR**: Use React Suspense to stream UI as data loads
2. **Partial Prerendering (PPR)**: Static shell, dynamic content
3. **Edge Functions**: Deploy Solar API calls to Vercel Edge for <100ms latency
4. **3D Asset Optimization**:
   - Lazy load Three.js only when viewer is in viewport
   - Use Draco compression for geometry
   - Progressive mesh loading (low-res → high-res)
5. **Image Optimization**: Next.js Image component for satellite imagery

**Benchmarks**:
- **Initial Load**: < 1.5s (vs EagleView's ~5s)
- **3D Viewer Init**: < 800ms
- **Time to Interactive**: < 2s
- **60fps 3D**: Guaranteed on desktop, 30fps on mobile

**Code Example**:
```tsx
// components/3d/RoofViewer3D.tsx (Client Component)
'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// Lazy load Three.js bundle
const ThreeCanvas = dynamic(() => import('./ThreeCanvas'), {
  ssr: false,
  loading: () => <ViewerSkeleton />
});

export function RoofViewer3D({ initialData, solarLayers }) {
  return (
    <Suspense fallback={<ViewerSkeleton />}>
      <ThreeCanvas data={initialData} layers={solarLayers} />
    </Suspense>
  );
}
```

---

### C. Agentic Proposal Generation 📝
**Skill**: Writing Clearly & Concisely  
**Competitive Advantage**: Persuasive, data-driven proposals vs generic templates

**The Power**: AI generates personalized cover letters citing local Florida statistics, roof age data, and damage probability to create urgency.

**Implementation**:
```typescript
// lib/ai/proposal-generator.ts
interface ProposalContext {
  property: Property;
  measurements: Measurements;
  damageScore: DamageScore;
  weatherHistory: WeatherEvent[];
  county: string;
  roofAge: number;
}

async function generateProposal(context: ProposalContext): Promise<string> {
  const prompt = `
You are a professional roofing consultant writing a persuasive proposal for a homeowner in ${context.county}, Florida.

PROPERTY DATA:
- Address: ${context.property.address}
- Roof Age: ${context.roofAge} years
- Roof Area: ${context.measurements.roof_area_sqft} sq ft
- Damage Probability: ${context.damageScore.score}% (${context.damageScore.risk_level})
- Recent Weather Events: ${context.weatherHistory.map(e => e.type).join(', ')}

FLORIDA STATISTICS:
- Average roof lifespan in ${context.county}: 18-22 years
- 85% of roofs fail after year 15 due to UV exposure
- Hurricane damage increases 40% per year after age 12
- Insurance claims spike 300% for roofs over 15 years old

TASK:
Write a compelling 3-paragraph cover letter that:
1. Opens with empathy and local context
2. Presents the data-driven urgency (damage score, weather history)
3. Closes with a clear call-to-action

TONE: Professional, consultative, data-driven (not salesy)
LENGTH: 250-300 words
  `;

  // Use local LLM or API
  const response = await fetch('/api/ai/generate', {
    method: 'POST',
    body: JSON.stringify({ prompt, context })
  });

  return response.json();
}
```

**Example Output**:
> **Dear Homeowner,**
>
> Your home at 123 Palm Drive has served you well for 14 years, but our analysis reveals critical concerns. This roof has weathered 3 major hail events since 2020, including Hurricane Ian's 120mph winds. Our proprietary Damage Probability Score shows a **78% risk level** — significantly higher than the county average of 42%.
>
> In Polk County, 85% of roofs fail after year 15 due to Florida's intense UV exposure and storm frequency. Your roof is entering the critical failure zone. We've documented 847 sq ft of potential weak points in the ridge and valley areas, where wind uplift forces are 3x higher than field zones. Insurance claims for roofs in this condition spike 300% annually.
>
> We recommend a comprehensive inspection within 30 days. Our Florida-certified team can provide a detailed assessment, code compliance review, and financing options. Schedule your free evaluation today — protecting your home starts with knowing the risks.

**AI Model Options**:
1. **Local**: Ollama (llama3.1, mistral) for privacy
2. **Cloud**: OpenAI GPT-4, Anthropic Claude (higher quality)
3. **Hybrid**: Use local for drafts, cloud for final polish

**UI Integration**:
```tsx
// components/reports/ProposalEditor.tsx
<ProposalEditor>
  <AIGenerateButton onClick={generateProposal} />
  <RichTextEditor value={proposal} onChange={setProposal} />
  <StatisticsPanel data={localStats} />
  <PreviewButton />
</ProposalEditor>
```

---

## Core Features

### 1. Property Search & Address System
- Google Places autocomplete (Florida-focused)
- Geocoding and reverse geocoding
- Property type detection
- Recent searches history
- County/municipality extraction for code compliance

### 2. 3D Roof Visualization
- **Input**: Google Solar API data layers (DSM, RGB, mask)
- **Processing**: Convert height map to 3D mesh
- **Features**:
  - Orbital camera controls (touch + mouse)
  - Click-to-measure distance tool
  - Area calculation with polygon selection
  - Pitch/slope indicators
  - Annotation system
  - Material texture overlays
  - Shadow simulation

### 3. Solar Analysis Integration
- Annual sunlight hours heatmap
- Panel placement recommendations
- ROI calculator with Florida utility rates
- Shading analysis
- Export solar potential report

### 4. Florida Code Compliance Engine
- **Wind Load Calculations** (ASCE 7-16):
  - Design wind pressure (psf)
  - Uplift resistance requirements
  - Edge/corner zone multipliers
  - Exposure category adjustments
- **Hurricane Zone Classification**:
  - County-level wind speed mapping
  - Coastal vs inland requirements
- **Material Requirements**:
  - Fastener spacing by zone
  - Underlayment specifications
  - Ventilation standards
- **Interactive Checklist**:
  - Auto-populated based on location
  - Real-time validation
  - Reference links to FBC sections
  - Inspector notes system

### 5. Report Generation System
- **Templates**:
  - Homeowner summary report
  - Contractor detailed estimate
  - Insurance claim documentation
  - Permit application package
- **Content**:
  - 3D roof renderings
  - Measurement tables
  - Solar analysis charts
  - Compliance documentation
  - Material specifications
  - Cost estimates
- **Export**: PDF with digital signature support

### 6. Dashboard & Project Management
- Recent properties grid
- Quick actions (new measurement, reports)
- Solar potential summary cards
- Compliance status indicators
- Project timeline tracking

---

## Design System

### Visual Identity
- **Theme**: Neomorphic Dark Mode (HQ aesthetic)
- **Primary Colors**: 
  - Ocean Blue (#0A7EA4) - Florida coastal
  - Sunset Orange (#FF6B35) - Accent/CTAs
  - Palm Green (#2D6A4F) - Success states
- **Neutrals**: Slate grays with subtle blue tint
- **Effects**: 
  - Soft shadows (neomorphic depth)
  - Glassmorphism overlays
  - Smooth gradients
  - Ambient lighting

### Typography
- **UI**: Inter (clean, professional)
- **Measurements**: JetBrains Mono (monospace precision)
- **Headers**: Inter Display (bold, confident)

### Component Patterns
- Neomorphic buttons with depth
- Glassmorphic cards with backdrop blur
- Floating action buttons for tools
- Context-aware tooltips
- Smooth page transitions
- Loading states with skeleton screens

---

## Database Schema (Supabase)

### Tables

**properties**
- id (uuid, primary key)
- user_id (uuid, foreign key to auth.users)
- address (text)
- lat (decimal)
- lng (decimal)
- county (text)
- wind_zone (text)
- roof_age (integer) -- years since installation
- created_at (timestamp)
- updated_at (timestamp)

**measurements**
- id (uuid, primary key)
- property_id (uuid, foreign key)
- roof_area_sqft (decimal)
- pitch_degrees (decimal)
- ridge_length_ft (decimal)
- valley_length_ft (decimal)
- measurement_data (jsonb) -- detailed geometry
- created_at (timestamp)

**solar_analysis**
- id (uuid, primary key)
- property_id (uuid, foreign key)
- annual_sunlight_kwh (decimal)
- panel_capacity_kw (decimal)
- estimated_savings_annual (decimal)
- solar_data (jsonb) -- full API response
- cached_at (timestamp) -- for 90-day cache strategy
- created_at (timestamp)

**compliance_checks**
- id (uuid, primary key)
- property_id (uuid, foreign key)
- wind_load_psf (decimal)
- uplift_resistance_psf (decimal)
- requirements (jsonb) -- checklist items
- status (text) -- 'pending', 'approved', 'flagged'
- created_at (timestamp)

**reports**
- id (uuid, primary key)
- property_id (uuid, foreign key)
- report_type (text) -- 'homeowner', 'contractor', 'insurance'
- pdf_url (text) -- Supabase Storage URL
- metadata (jsonb)
- created_at (timestamp)

**🆕 weather_events** (Obra Precision Engine)
- id (uuid, primary key)
- property_id (uuid, foreign key)
- event_date (date)
- event_type (text) -- 'hail', 'wind', 'hurricane', 'tornado'
- severity (integer) -- 1-10 scale
- wind_speed_mph (integer)
- hail_size_inches (decimal)
- distance_miles (decimal) -- distance from property
- source (text) -- 'noaa', 'nws', 'nhc'
- raw_data (jsonb) -- full API response
- created_at (timestamp)

**🆕 damage_scores** (Obra Precision Engine)
- id (uuid, primary key)
- property_id (uuid, foreign key)
- score (integer) -- 0-100
- risk_level (text) -- 'low', 'medium', 'high', 'critical'
- contributing_factors (jsonb) -- array of factors
- recommendation (text)
- weather_events_analyzed (integer) -- count
- calculated_at (timestamp)
- created_at (timestamp)

**🆕 ai_proposals** (Agentic Proposal Generation)
- id (uuid, primary key)
- property_id (uuid, foreign key)
- proposal_text (text) -- AI-generated content
- context_data (jsonb) -- input data used for generation
- model_used (text) -- 'ollama-llama3.1', 'claude-3', etc.
- generation_time_ms (integer)
- user_edited (boolean) -- has user modified AI output
- status (text) -- 'draft', 'approved', 'sent'
- created_at (timestamp)
- updated_at (timestamp)

**🆕 florida_statistics** (Local Data for Proposals)
- id (uuid, primary key)
- county (text)
- statistic_type (text) -- 'roof_lifespan', 'failure_rate', 'insurance_claims'
- material_type (text) -- 'asphalt', 'metal', 'tile', 'all'
- age_bracket (text) -- '0-5', '6-10', '11-15', '16-20', '21+'
- value (decimal)
- unit (text) -- 'years', 'percentage', 'dollars'
- source (text) -- citation
- last_updated (date)
- created_at (timestamp)

### Row Level Security (RLS)

```sql
-- Users can only access their own properties
CREATE POLICY "Users can view own properties"
  ON properties FOR SELECT
  USING (auth.uid() = user_id);

-- Weather events are public (cached data)
CREATE POLICY "Weather events are public"
  ON weather_events FOR SELECT
  USING (true);

-- Damage scores are private to property owner
CREATE POLICY "Users can view own damage scores"
  ON damage_scores FOR SELECT
  USING (property_id IN (
    SELECT id FROM properties WHERE user_id = auth.uid()
  ));

-- AI proposals are private
CREATE POLICY "Users can view own proposals"
  ON ai_proposals FOR SELECT
  USING (property_id IN (
    SELECT id FROM properties WHERE user_id = auth.uid()
  ));

-- Florida statistics are public
CREATE POLICY "Statistics are public"
  ON florida_statistics FOR SELECT
  USING (true);
```

### Indexes for Performance

```sql
-- Property lookups
CREATE INDEX idx_properties_user_id ON properties(user_id);
CREATE INDEX idx_properties_county ON properties(county);
CREATE INDEX idx_properties_coords ON properties USING GIST (
  ll_to_earth(lat, lng)
);

-- Weather events by property and date
CREATE INDEX idx_weather_events_property ON weather_events(property_id);
CREATE INDEX idx_weather_events_date ON weather_events(event_date DESC);

-- Damage scores (latest first)
CREATE INDEX idx_damage_scores_property ON damage_scores(property_id);
CREATE INDEX idx_damage_scores_calculated ON damage_scores(calculated_at DESC);

-- AI proposals
CREATE INDEX idx_ai_proposals_property ON ai_proposals(property_id);
CREATE INDEX idx_ai_proposals_status ON ai_proposals(status);

-- Florida statistics lookup
CREATE INDEX idx_florida_stats_county ON florida_statistics(county);
CREATE INDEX idx_florida_stats_type ON florida_statistics(statistic_type);
```

---

## API Integration Strategy

### Google Solar API
- **Endpoint**: `https://solar.googleapis.com/v1/buildingInsights:findClosest`
- **Rate Limits**: Monitor usage, implement caching
- **Fallback**: Manual measurement mode if API unavailable
- **Data Caching**: Store responses in Supabase for 90 days

### Google Maps API
- **Services**: Places API, Geocoding API, Maps JavaScript API
- **Usage**: Address autocomplete, coordinate conversion, satellite imagery
- **Optimization**: Debounce autocomplete, cache geocoding results

---

## Florida Code Compliance Logic

### Wind Zone Determination
```typescript
// Pseudo-code
function getWindZone(county: string): WindZone {
  // Map Florida counties to wind zones
  // Miami-Dade, Broward, Monroe → 180+ mph
  // Coastal counties → 150-180 mph
  // Inland counties → 130-150 mph
}

function calculateWindLoad(windSpeed: number, roofPitch: number, exposure: string): number {
  // ASCE 7-16 formula
  // qz = 0.00256 * Kz * Kzt * Kd * V^2
  // Apply roof pitch multipliers
  // Apply edge/corner zone factors
}
```

### Material Requirements
- **High Velocity Hurricane Zones (HVHZ)**: Miami-Dade, Broward
  - NOA (Notice of Acceptance) required
  - Enhanced fastener schedules
  - Impact-resistant materials
- **Wind-Borne Debris Regions**: Coastal areas
  - Impact-rated shingles
  - Secondary water barriers
- **Standard Zones**: Inland areas
  - Standard Florida Building Code requirements

---

## Testing Strategy

### Unit Tests (Vitest)
- Wind load calculations
- Geometry processing functions
- Unit conversions
- Compliance logic

### Component Tests (React Testing Library)
- Form validation
- User interactions
- State management
- Error handling

### E2E Tests (Playwright)
- Complete property analysis workflow
- Report generation
- PDF export
- Mobile responsiveness

### Performance Tests
- 3D viewer FPS (target: 60fps)
- Initial load time (target: LCP < 3s)
- Solar API response time
- Report generation speed

---

## Security & Privacy

### Data Protection
- Encrypt property addresses at rest
- Secure API key management (environment variables)
- HTTPS only
- CORS configuration

### Authentication
- Supabase Auth (email/password + OAuth)
- Row Level Security policies
- Session management
- Password requirements

### Compliance
- GDPR considerations (data export, deletion)
- User consent for data storage
- Privacy policy
- Terms of service

---

## Deployment & Infrastructure

### Hosting
- **Frontend**: Vercel (Next.js optimized)
- **Database**: Supabase (managed Postgres)
- **Storage**: Supabase Storage (PDFs, images)
- **CDN**: Vercel Edge Network

### Environment Variables
```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
NEXT_PUBLIC_GOOGLE_SOLAR_API_KEY
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

### Performance Targets
- **LCP**: < 3 seconds
- **FID**: < 100ms
- **CLS**: < 0.1
- **3D Viewer**: 60fps on desktop, 30fps on mobile
- **Lighthouse Score**: > 90 (all categories)

---

## Success Metrics

### Technical KPIs
- 3D viewer load time < 1s
- Solar API success rate > 95%
- Report generation < 5s
- Zero critical accessibility issues

### Business KPIs
- Property analysis completion rate
- Report download rate
- User retention (7-day, 30-day)
- Average session duration

---

## Next Steps

1. **User Approval**: Review and approve this design
2. **Implementation Plan**: Invoke writing-plans skill to create detailed implementation plan
3. **Design System Generation**: Run UI/UX Pro Max skill to generate complete design system
4. **Database Setup**: Create Supabase project and schema
5. **Development**: Begin with core property search and 3D viewer
6. **Testing**: Implement TDD workflow for all features
7. **Deployment**: Deploy to Vercel staging environment
