'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@clerk/nextjs';
import { createClerkSupabaseClient } from '@/lib/supabaseClient';
import { getBuildingInsights } from '@/lib/api/google-solar';
import Script from 'next/script';

interface AddressSearchProps {
    onSearchComplete?: (projectId: string) => void;
}

interface PlacePrediction {
    description: string;
    place_id: string;
    structured_formatting: {
        main_text: string;
        secondary_text: string;
    };
}

export default function AddressSearch({ onSearchComplete }: AddressSearchProps) {
    const { session } = useSession();
    const router = useRouter();
    const [address, setAddress] = useState('');
    const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
    const [showPredictions, setShowPredictions] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
    const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null);

    // Fetch address predictions as user types
    const handleAddressChange = (value: string) => {
        setAddress(value);
        setError(null);

        if (value.length < 3) {
            setPredictions([]);
            setShowPredictions(false);
            return;
        }

        if (!googleMapsLoaded || !window.google) {
            console.log('Google Maps not loaded yet');
            return;
        }

        if (!autocompleteService.current) {
            autocompleteService.current = new google.maps.places.AutocompleteService();
        }

        autocompleteService.current.getPlacePredictions(
            {
                input: value,
                componentRestrictions: { country: 'us' },
                types: ['address'],
            },
            (predictions, status) => {
                if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
                    setPredictions(predictions);
                    setShowPredictions(true);
                } else {
                    setPredictions([]);
                    setShowPredictions(false);
                }
            }
        );
    };

    // Handle prediction selection
    const handlePredictionClick = (prediction: PlacePrediction) => {
        setAddress(prediction.description);
        setSelectedPlaceId(prediction.place_id);
        setPredictions([]);
        setShowPredictions(false);
    };

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!address.trim()) {
            setError('Please enter an address');
            return;
        }

        if (!session) {
            setError('Please sign in to scan properties');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Step 1: Geocode the address using Place ID if available
            let geocodeUrl;
            if (selectedPlaceId) {
                geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?place_id=${selectedPlaceId}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`;
            } else {
                geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
                    address
                )}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`;
            }

            const geocodeResponse = await fetch(geocodeUrl);
            const geocodeData = await geocodeResponse.json();

            if (geocodeData.status !== 'OK' || !geocodeData.results[0]) {
                throw new Error('Address not found. Please try a different address.');
            }

            const location = geocodeData.results[0].geometry.location;
            const formattedAddress = geocodeData.results[0].formatted_address;

            // Step 2: Create project in Supabase FIRST
            const supabase = createClerkSupabaseClient(session);

            const { data: project, error: insertError } = await supabase
                .from('properties')
                .insert({
                    user_id: session.user.id,
                    address: formattedAddress,
                    latitude: location.lat,
                    longitude: location.lng,
                })
                .select()
                .single();

            if (insertError) throw insertError;

            // Step 3: Get solar data from Google Solar API
            try {
                const buildingInsights = await getBuildingInsights(
                    location.lat,
                    location.lng
                );

                // Step 4: Update project with solar data
                const { error: updateError } = await supabase
                    .from('properties')
                    .update({
                        roof_area_m2: buildingInsights.solarPotential.wholeRoofStats.areaMeters2,
                        roof_area_sqft: buildingInsights.solarPotential.wholeRoofStats.areaMeters2 * 10.764,
                        max_panels: buildingInsights.solarPotential.maxArrayPanelsCount,
                        max_sunshine_hours_per_year:
                            buildingInsights.solarPotential.maxSunshineHoursPerYear,
                        solar_data: buildingInsights,
                    })
                    .eq('id', project.id);

                if (updateError) console.error('Error updating solar data:', updateError);
            } catch (solarError) {
                console.error('Solar API error:', solarError);
                // Continue anyway - we have the project created
            }

            // Step 5: Navigate to project view
            if (onSearchComplete) {
                onSearchComplete(project.id);
            } else {
                router.push(`/property/${project.id}`);
            }
        } catch (err) {
            console.error('Search error:', err);
            setError(err instanceof Error ? err.message : 'Failed to process address');
            setLoading(false);
        }
    };

    return (
        <>
            {/* Load Google Maps API */}
            <Script
                src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`}
                onLoad={() => {
                    setGoogleMapsLoaded(true);
                    console.log('Google Maps loaded successfully');
                }}
                onError={() => {
                    setError('Failed to load Google Maps. Please check your API key.');
                }}
            />

            <form onSubmit={handleSearch} className="w-full">
                <div className="neo-card">
                    <h3 className="text-2xl font-bold mb-4 text-foreground">
                        Scan a Property
                    </h3>
                    <p className="text-muted-foreground mb-6">
                        Enter any address to analyze solar potential and roof measurements
                    </p>

                    <div className="space-y-4 relative">
                        <div className="relative">
                            <input
                                ref={inputRef}
                                type="text"
                                value={address}
                                onChange={(e) => handleAddressChange(e.target.value)}
                                onFocus={() => predictions.length > 0 && setShowPredictions(true)}
                                placeholder="Start typing an address..."
                                className="neo-input w-full text-lg"
                                disabled={loading}
                                autoComplete="off"
                            />

                            {/* Autocomplete Dropdown */}
                            {showPredictions && predictions.length > 0 && (
                                <div className="absolute z-50 w-full mt-2 neo-card max-h-64 overflow-y-auto">
                                    {predictions.map((prediction) => (
                                        <div
                                            key={prediction.place_id}
                                            onClick={() => handlePredictionClick(prediction)}
                                            className="p-3 hover:bg-surface-elevated cursor-pointer transition-colors border-b border-border last:border-b-0"
                                        >
                                            <div className="font-semibold text-foreground">
                                                {prediction.structured_formatting.main_text}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {prediction.structured_formatting.secondary_text}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {error && (
                            <div className="glass-card border-l-4 border-sunset">
                                <p className="text-sm text-sunset">{error}</p>
                            </div>
                        )}

                        {!googleMapsLoaded && (
                            <div className="glass-card border-l-4 border-ocean">
                                <p className="text-sm text-muted-foreground">
                                    Loading address autocomplete...
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || !session}
                            className="neo-button w-full text-lg py-4"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <svg
                                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-foreground"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        ></circle>
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                    </svg>
                                    Analyzing...
                                </span>
                            ) : (
                                '🛰️ Start Scan'
                            )}
                        </button>

                        {!session && (
                            <p className="text-sm text-muted-foreground text-center">
                                Please sign in to scan properties
                            </p>
                        )}
                    </div>
                </div>
            </form>
        </>
    );
}
