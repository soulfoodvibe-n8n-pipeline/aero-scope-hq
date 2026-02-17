import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import RoofViewerWrapper from '@/components/viewer/RoofViewerWrapper';

interface PropertyPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function PropertyPage(props: PropertyPageProps) {
    const params = await props.params;
    const { id } = params;

    console.log('[Property Page] Loading property:', id);

    // Create Supabase client (server-side, no RLS)
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Fetch property data
    const { data: property, error } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

    console.log('[Property Page] Query result:', { property, error });

    if (error || !property) {
        console.error('[Property Page] Property not found or error:', error);
        notFound();
    }

    // Fetch imagery data if we have coordinates
    let imageryData = null;
    if (property.latitude && property.longitude) {
        try {
            const imageryResponse = await fetch(
                `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3002'}/api/solar-imagery?latitude=${property.latitude}&longitude=${property.longitude}&radiusMeters=50`,
                { next: { revalidate: 86400 } } // Cache for 24 hours
            );

            if (imageryResponse.ok) {
                imageryData = await imageryResponse.json();
                console.log('[Property Page] Imagery data loaded:', imageryData);
            } else {
                console.warn('[Property Page] Failed to load imagery:', imageryResponse.status);
            }
        } catch (imageryError) {
            console.error('[Property Page] Error fetching imagery:', imageryError);
            // Continue without imagery - will fallback to colored planes
        }
    }

    return (
        <div className="min-h-screen p-8 bg-background">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <Link href="/dashboard" className="neo-button">
                        ← Back to Dashboard
                    </Link>
                    <Link href="/" className="neo-button">
                        🏠 Home
                    </Link>
                </div>

                {/* Property Info */}
                <div className="neo-card mb-8">
                    <h1 className="text-4xl font-bold mb-4 text-gradient-ocean">
                        {property.address}
                    </h1>
                    <div className="flex gap-4 text-sm text-muted-foreground">
                        <span>📍 {property.latitude?.toFixed(6)}, {property.longitude?.toFixed(6)}</span>
                        <span>📅 Scanned: {new Date(property.created_at).toLocaleDateString()}</span>
                    </div>
                </div>

                {/* Solar Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="neo-card text-center">
                        <div className="text-4xl font-bold text-gradient-ocean mb-2">
                            {property.roof_area_m2 ? `${property.roof_area_m2.toFixed(0)}` : '—'}
                        </div>
                        <div className="text-sm text-muted-foreground">Roof Area (m²)</div>
                    </div>

                    <div className="neo-card text-center">
                        <div className="text-4xl font-bold text-gradient-ocean mb-2">
                            {property.roof_area_sqft ? `${property.roof_area_sqft.toFixed(0)}` : '—'}
                        </div>
                        <div className="text-sm text-muted-foreground">Roof Area (sqft)</div>
                    </div>

                    <div className="neo-card text-center">
                        <div className="text-4xl font-bold text-gradient-sunset mb-2">
                            {property.max_panels || '—'}
                        </div>
                        <div className="text-sm text-muted-foreground">Max Solar Panels</div>
                    </div>

                    <div className="neo-card text-center">
                        <div className="text-4xl font-bold text-gradient-ocean mb-2">
                            {property.max_sunshine_hours_per_year
                                ? `${(property.max_sunshine_hours_per_year / 1000).toFixed(1)}k`
                                : '—'}
                        </div>
                        <div className="text-sm text-muted-foreground">Sunshine Hours/Year</div>
                    </div>
                </div>

                {/* 3D Roof Viewer */}
                <div className="neo-card mb-8">
                    <h2 className="text-2xl font-bold mb-4 text-foreground">
                        3D Roof Visualization
                    </h2>
                    <RoofViewerWrapper
                        solarData={property.solar_data}
                        imageryData={imageryData}
                    />
                </div>

                {/* Solar Data Details */}
                {property.solar_data && (
                    <div className="neo-card mb-8">
                        <h2 className="text-2xl font-bold mb-4 text-foreground">
                            Solar Analysis Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-lg font-semibold text-foreground mb-2">
                                    Roof Configuration
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Roof Segments:</span>
                                        <span className="text-foreground font-medium">
                                            {property.solar_data.solarPotential?.roofSegmentStats?.length || 0}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Building Height:</span>
                                        <span className="text-foreground font-medium">
                                            {property.solar_data.solarPotential?.buildingStats?.areaMeters2
                                                ? `${property.solar_data.solarPotential.buildingStats.areaMeters2.toFixed(0)} m²`
                                                : '—'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-lg font-semibold text-foreground mb-2">
                                    Solar Potential
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Max Array Panels:</span>
                                        <span className="text-foreground font-medium">
                                            {property.solar_data.solarPotential?.maxArrayPanelsCount || '—'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Panel Capacity:</span>
                                        <span className="text-foreground font-medium">
                                            {property.solar_data.solarPotential?.panelCapacityWatts
                                                ? `${property.solar_data.solarPotential.panelCapacityWatts} W`
                                                : '—'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-4">
                    <button className="neo-button flex-1">
                        📄 Generate Report (Coming Soon)
                    </button>
                    <button className="neo-button flex-1">
                        📊 FBC Code Analysis (Coming Soon)
                    </button>
                    <button className="neo-button flex-1">
                        💰 Calculate Savings (Coming Soon)
                    </button>
                </div>
            </div>
        </div>
    );
}
