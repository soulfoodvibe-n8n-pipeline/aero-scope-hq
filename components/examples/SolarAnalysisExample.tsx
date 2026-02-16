'use client';

import { useSession } from '@clerk/nextjs';
import { createClerkSupabaseClient } from '@/lib/supabaseClient';
import { getBuildingInsights, calculateSolarSavings } from '@/lib/api/google-solar';
import { useState } from 'react';

/**
 * Example Component: Solar Analysis
 * 
 * Demonstrates how to:
 * 1. Use Clerk authentication
 * 2. Create authenticated Supabase client
 * 3. Call Google Solar API
 * 4. Save results to Supabase
 */
export default function SolarAnalysisExample() {
    const { session } = useSession();
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<any>(null);

    const analyzeSolarPotential = async (latitude: number, longitude: number) => {
        if (!session) {
            alert('Please sign in to analyze properties');
            return;
        }

        setLoading(true);

        try {
            // Step 1: Get building insights from Google Solar API
            const buildingInsights = await getBuildingInsights(latitude, longitude);

            // Step 2: Calculate solar savings
            const savings = calculateSolarSavings(buildingInsights);

            // Step 3: Save to Supabase with Clerk authentication
            const supabase = createClerkSupabaseClient(session);

            const { data, error } = await supabase
                .from('properties')
                .insert({
                    latitude,
                    longitude,
                    postal_code: buildingInsights.postalCode,
                    roof_area_m2: buildingInsights.solarPotential.wholeRoofStats.areaMeters2,
                    max_panels: buildingInsights.solarPotential.maxArrayPanelsCount,
                    annual_savings: savings.annualSavings,
                    solar_data: buildingInsights,
                })
                .select()
                .single();

            if (error) throw error;

            setResults({
                buildingInsights,
                savings,
                savedProperty: data,
            });
        } catch (error) {
            console.error('Error analyzing solar potential:', error);
            alert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="neo-card">
            <h2 className="text-2xl font-bold mb-4">Solar Analysis Example</h2>

            <button
                onClick={() => analyzeSolarPotential(28.0836, -81.9498)} // Haines City, FL
                disabled={loading || !session}
                className="neo-button mb-4"
            >
                {loading ? 'Analyzing...' : 'Analyze Haines City Property'}
            </button>

            {!session && (
                <p className="text-muted-foreground mb-4">
                    Please sign in to use this feature
                </p>
            )}

            {results && (
                <div className="space-y-4">
                    <div className="glass-card">
                        <h3 className="text-xl font-bold mb-2">Solar Potential</h3>
                        <p>Roof Area: {results.buildingInsights.solarPotential.wholeRoofStats.areaMeters2.toFixed(2)} m²</p>
                        <p>Max Panels: {results.buildingInsights.solarPotential.maxArrayPanelsCount}</p>
                        <p>Annual Savings: ${results.savings.annualSavings.toLocaleString()}</p>
                        <p>20-Year Savings: ${results.savings.twentyYearSavings.toLocaleString()}</p>
                        <p>Payback Period: {results.savings.paybackYears.toFixed(1)} years</p>
                    </div>

                    <div className="glass-card">
                        <h3 className="text-xl font-bold mb-2">Saved to Database</h3>
                        <p>Property ID: {results.savedProperty.id}</p>
                        <p>Created: {new Date(results.savedProperty.created_at).toLocaleString()}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
