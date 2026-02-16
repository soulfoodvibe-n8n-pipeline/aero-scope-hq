import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const input = searchParams.get('input');

    if (!input) {
        return NextResponse.json({ error: 'Missing input parameter' }, { status: 400 });
    }

    // Use the API key from environment variable (server-side only, not exposed to client)
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
        return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
    }

    try {
        const response = await fetch(
            `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
                input
            )}&types=address&components=country:us&key=${apiKey}`,
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );

        const data = await response.json();

        // Log the response for debugging
        if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
            console.error('Places API error:', data);
        }

        return NextResponse.json(data);
    } catch (error) {
        console.error('Autocomplete API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch autocomplete suggestions' },
            { status: 500 }
        );
    }
}
