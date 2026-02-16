-- AeroScopeHQ Database Schema
-- Supabase PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- PROPERTIES TABLE
-- Stores property data and solar analysis results
-- =============================================
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL, -- Clerk user ID
  
  -- Location
  address TEXT,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  postal_code TEXT,
  county TEXT,
  
  -- Roof Data
  roof_area_m2 DECIMAL(10, 2),
  roof_area_sqft DECIMAL(10, 2),
  pitch_degrees DECIMAL(5, 2),
  
  -- Solar Potential
  max_panels INTEGER,
  max_sunshine_hours_per_year DECIMAL(10, 2),
  annual_energy_kwh DECIMAL(10, 2),
  annual_savings DECIMAL(10, 2),
  
  -- Google Solar API Response (JSONB for flexibility)
  solar_data JSONB,
  
  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Indexes
  CONSTRAINT properties_user_id_idx UNIQUE (user_id, latitude, longitude)
);

CREATE INDEX properties_user_id_idx ON properties(user_id);
CREATE INDEX properties_location_idx ON properties(latitude, longitude);

-- =============================================
-- ROOF SEGMENTS TABLE
-- Individual roof planes from Solar API
-- =============================================
CREATE TABLE roof_segments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  
  -- Geometry
  segment_index INTEGER NOT NULL,
  pitch_degrees DECIMAL(5, 2),
  azimuth_degrees DECIMAL(5, 2),
  area_m2 DECIMAL(10, 2),
  
  -- Solar Data
  sunshine_hours_median DECIMAL(10, 2),
  
  -- Bounding Box (for 3D visualization)
  center_lat DECIMAL(10, 8),
  center_lng DECIMAL(11, 8),
  bbox_sw_lat DECIMAL(10, 8),
  bbox_sw_lng DECIMAL(11, 8),
  bbox_ne_lat DECIMAL(10, 8),
  bbox_ne_lng DECIMAL(11, 8),
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX roof_segments_property_id_idx ON roof_segments(property_id);

-- =============================================
-- SUPPLEMENTS TABLE
-- Insurance supplement requests
-- =============================================
CREATE TABLE supplements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  
  -- Supplement Details
  supplement_type TEXT NOT NULL, -- 'wind_mitigation', 'code_upgrade', 'material_upgrade'
  total_amount DECIMAL(10, 2) NOT NULL,
  
  -- Status Tracking
  status TEXT DEFAULT 'draft', -- 'draft', 'submitted', 'approved', 'denied'
  submitted_at TIMESTAMP,
  approved_at TIMESTAMP,
  denied_at TIMESTAMP,
  denial_reason TEXT,
  
  -- Generated Documents
  letter_of_necessity TEXT,
  xactimate_export TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX supplements_property_id_idx ON supplements(property_id);
CREATE INDEX supplements_user_id_idx ON supplements(user_id);
CREATE INDEX supplements_status_idx ON supplements(status);

-- =============================================
-- SUPPLEMENT LINE ITEMS TABLE
-- Individual line items in a supplement
-- =============================================
CREATE TABLE supplement_line_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  supplement_id UUID REFERENCES supplements(id) ON DELETE CASCADE,
  
  -- Line Item Details
  description TEXT NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  
  -- Code References
  fbc_code_reference TEXT, -- e.g., 'FBC R908.3.1.1'
  xactimate_code TEXT, -- e.g., 'RFG NAIL'
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX supplement_line_items_supplement_id_idx ON supplement_line_items(supplement_id);

-- =============================================
-- FBC CODE CITATIONS TABLE
-- Florida Building Code reference database
-- =============================================
CREATE TABLE fbc_code_citations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Code Details
  code_section TEXT UNIQUE NOT NULL, -- 'FBC R908.3.1.1'
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  edition TEXT NOT NULL, -- '7th', '8th'
  
  -- Applicability Rules (JSONB for complex logic)
  applicability_rules JSONB,
  
  -- Cost Impact
  typical_cost_impact DECIMAL(10, 2),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX fbc_code_citations_code_section_idx ON fbc_code_citations(code_section);

-- =============================================
-- WIND ZONES TABLE
-- Florida wind zone mapping
-- =============================================
CREATE TABLE wind_zones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Location
  county TEXT NOT NULL,
  municipality TEXT,
  
  -- Wind Zone Classification
  zone_type TEXT NOT NULL, -- 'HVHZ', 'Wind-Borne Debris', 'Standard'
  design_wind_speed_mph INTEGER NOT NULL,
  
  -- Geometry (for geographic lookup)
  boundary JSONB, -- GeoJSON polygon
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX wind_zones_county_idx ON wind_zones(county);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- Ensure users can only access their own data
-- =============================================

-- Enable RLS
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplements ENABLE ROW LEVEL SECURITY;

-- Properties Policy: Users can only see their own properties
CREATE POLICY "Users can view their own properties"
  ON properties FOR SELECT
  USING (auth.jwt() ->> 'sub' = user_id);

CREATE POLICY "Users can insert their own properties"
  ON properties FOR INSERT
  WITH CHECK (auth.jwt() ->> 'sub' = user_id);

CREATE POLICY "Users can update their own properties"
  ON properties FOR UPDATE
  USING (auth.jwt() ->> 'sub' = user_id);

-- Supplements Policy: Users can only see their own supplements
CREATE POLICY "Users can view their own supplements"
  ON supplements FOR SELECT
  USING (auth.jwt() ->> 'sub' = user_id);

CREATE POLICY "Users can insert their own supplements"
  ON supplements FOR INSERT
  WITH CHECK (auth.jwt() ->> 'sub' = user_id);

CREATE POLICY "Users can update their own supplements"
  ON supplements FOR UPDATE
  USING (auth.jwt() ->> 'sub' = user_id);

-- =============================================
-- FUNCTIONS
-- =============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON properties
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_supplements_updated_at BEFORE UPDATE ON supplements
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fbc_code_citations_updated_at BEFORE UPDATE ON fbc_code_citations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
