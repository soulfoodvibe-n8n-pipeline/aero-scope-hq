import { NextRequest, NextResponse } from 'next/server';
import { getDataLayers } from '@/lib/api/google-solar';

/**
 * Solar Imagery API Route
 * 
 * Fetches RGB imagery and other data layers from Google Solar API.
 * Server-side only to protect API key.
 */

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const latitude = parseFloat(searchParams.get('latitude') || '');
        const longitude = parseFloat(searchParams.get('longitude') || '');
        const radiusMeters = parseInt(searchParams.get('radiusMeters') || '50');

        // Validate params
        if (isNaN(latitude) || isNaN(longitude)) {
            return NextResponse.json(
                { error: 'Invalid latitude or longitude' },
                { status: 400 }
            );
        }

        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            return NextResponse.json(
                { error: 'Latitude/longitude out of range' },
                { status: 400 }
            );
        }

        console.log('[Solar Imagery API] Fetching data layers for:', { latitude, longitude, radiusMeters });

        // Fetch data layers from Google Solar API
        const dataLayers = await getDataLayers(latitude, longitude, radiusMeters, 'HIGH');

        console.log('[Solar Imagery API] Data layers received:', {
            hasRgb: !!dataLayers.rgbUrl,
            hasDsm: !!dataLayers.dsmUrl,
            quality: dataLayers.imageryQuality,
        });

        // Return imagery data
        return NextResponse.json({
            rgbUrl: dataLayers.rgbUrl,
            dsmUrl: dataLayers.dsmUrl,
            maskUrl: dataLayers.maskUrl,
            imageryDate: dataLayers.imageryDate,
            imageryQuality: dataLayers.imageryQuality,
        }, {
            headers: {
                // Cache for 24 hours (imagery doesn't change often)
                'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200',
            },
        });

    } catch (error) {
        console.error('[Solar Imagery API] Error:', error);

        return NextResponse.json(
            {
                error: 'Failed to fetch solar imagery',
                message: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}
