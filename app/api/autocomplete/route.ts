import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const input = searchParams.get('input');

    if (!input) {
        return NextResponse.json({ error: 'Missing input parameter' }, { status: 400 });
    }

    try {
        const response = await fetch(
            `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
                input
            )}&types=address&components=country:us&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`,
            {
                method: 'GET',
            }
        );

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Autocomplete API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch autocomplete suggestions' },
            { status: 500 }
        );
    }
}
