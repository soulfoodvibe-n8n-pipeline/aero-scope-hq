/**
 * Google Solar API Client
 * 
 * Provides access to Google's Solar API for:
 * - Building insights (roof geometry, solar potential)
 * - Data layers (DSM, RGB imagery, solar flux)
 * - Solar panel configurations
 * 
 * API Documentation: https://developers.google.com/maps/documentation/solar
 */

const SOLAR_API_BASE_URL = 'https://solar.googleapis.com/v1';
const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_SOLAR_API_KEY;

export interface BuildingInsights {
    name: string;
    center: {
        latitude: number;
        longitude: number;
    };
    boundingBox: {
        sw: { latitude: number; longitude: number };
        ne: { latitude: number; longitude: number };
    };
    imageryDate: {
        year: number;
        month: number;
        day: number;
    };
    imageryProcessedDate: {
        year: number;
        month: number;
        day: number;
    };
    postalCode: string;
    administrativeArea: string;
    statisticalArea: string;
    regionCode: string;
    solarPotential: {
        maxArrayPanelsCount: number;
        maxArrayAreaMeters2: number;
        maxSunshineHoursPerYear: number;
        carbonOffsetFactorKgPerMwh: number;
        wholeRoofStats: {
            areaMeters2: number;
            sunshineQuantiles: number[];
            groundAreaMeters2: number;
        };
        roofSegmentStats: Array<{
            pitchDegrees: number;
            azimuthDegrees: number;
            stats: {
                areaMeters2: number;
                sunshineQuantiles: number[];
                groundAreaMeters2: number;
            };
            center: {
                latitude: number;
                longitude: number;
            };
            boundingBox: {
                sw: { latitude: number; longitude: number };
                ne: { latitude: number; longitude: number };
            };
        }>;
        solarPanelConfigs: Array<{
            panelsCount: number;
            yearlyEnergyDcKwh: number;
            roofSegmentSummaries: Array<{
                pitchDegrees: number;
                azimuthDegrees: number;
                panelsCount: number;
                yearlyEnergyDcKwh: number;
                segmentIndex: number;
            }>;
        }>;
        financialAnalyses: Array<{
            monthlyBill: {
                currencyCode: string;
                units: string;
            };
            defaultBill: boolean;
            averageKwhPerMonth: number;
            panelConfigIndex: number;
        }>;
    };
    imageryQuality: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface DataLayersRequest {
    location: {
        latitude: number;
        longitude: number;
    };
    radiusMeters: number;
    view: 'FULL_LAYERS' | 'DSM_LAYER' | 'RGB_LAYER' | 'MASK_LAYER' | 'ANNUAL_FLUX_LAYER' | 'MONTHLY_FLUX_LAYER' | 'HOURLY_SHADE_LAYER';
    requiredQuality: 'HIGH' | 'MEDIUM' | 'LOW';
    pixelSizeMeters?: number;
}

export interface DataLayersResponse {
    imageryDate: {
        year: number;
        month: number;
        day: number;
    };
    imageryProcessedDate: {
        year: number;
        month: number;
        day: number;
    };
    dsmUrl: string;
    rgbUrl: string;
    maskUrl: string;
    annualFluxUrl: string;
    monthlyFluxUrl: string;
    hourlyShadeUrls: string[];
    imageryQuality: 'HIGH' | 'MEDIUM' | 'LOW';
}

/**
 * Get building insights for a specific location
 * Returns roof geometry, solar potential, and panel configurations
 */
export async function getBuildingInsights(
    latitude: number,
    longitude: number
): Promise<BuildingInsights> {
    const url = `${SOLAR_API_BASE_URL}/buildingInsights:findClosest?location.latitude=${latitude}&location.longitude=${longitude}&key=${API_KEY}`;

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(`Solar API Error: ${error.error?.message || response.statusText}`);
    }

    return response.json();
}

/**
 * Get data layers (DSM, RGB, mask, flux) for a location
 * Used for 3D visualization and detailed solar analysis
 */
export async function getDataLayers(
    latitude: number,
    longitude: number,
    radiusMeters: number = 50,
    requiredQuality: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH'
): Promise<DataLayersResponse> {
    const url = `${SOLAR_API_BASE_URL}/dataLayers:get?key=${API_KEY}`;

    const requestBody: DataLayersRequest = {
        location: {
            latitude,
            longitude,
        },
        radiusMeters,
        view: 'FULL_LAYERS',
        requiredQuality,
        pixelSizeMeters: 0.1, // 10cm resolution
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(`Solar API Error: ${error.error?.message || response.statusText}`);
    }

    return response.json();
}

/**
 * Calculate solar savings based on panel configuration
 */
export function calculateSolarSavings(
    buildingInsights: BuildingInsights,
    electricityRatePerKwh: number = 0.12 // Florida average
): {
    annualSavings: number;
    twentyYearSavings: number;
    paybackYears: number;
    panelsCount: number;
    yearlyEnergyKwh: number;
} {
    // Get the best panel configuration (highest energy production)
    const bestConfig = buildingInsights.solarPotential.solarPanelConfigs.reduce((best, current) => {
        return current.yearlyEnergyDcKwh > best.yearlyEnergyDcKwh ? current : best;
    });

    const yearlyEnergyKwh = bestConfig.yearlyEnergyDcKwh;
    const annualSavings = yearlyEnergyKwh * electricityRatePerKwh;
    const twentyYearSavings = annualSavings * 20;

    // Estimate installation cost ($3/watt average in Florida)
    const estimatedCostPerPanel = 350; // ~350W panels at $3/watt
    const totalInstallationCost = bestConfig.panelsCount * estimatedCostPerPanel;
    const paybackYears = totalInstallationCost / annualSavings;

    return {
        annualSavings,
        twentyYearSavings,
        paybackYears,
        panelsCount: bestConfig.panelsCount,
        yearlyEnergyKwh,
    };
}

/**
 * Convert roof segment data to 3D-friendly format
 * Used for Digital Twin visualization
 */
export function convertToRoofGeometry(buildingInsights: BuildingInsights) {
    return buildingInsights.solarPotential.roofSegmentStats.map((segment, index) => ({
        id: `segment-${index}`,
        pitch: segment.pitchDegrees,
        azimuth: segment.azimuthDegrees,
        area: segment.stats.areaMeters2,
        center: segment.center,
        boundingBox: segment.boundingBox,
        sunshineHours: segment.stats.sunshineQuantiles[5], // Median sunshine
    }));
}
