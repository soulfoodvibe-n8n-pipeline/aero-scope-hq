/**
 * Roof Geometry Utilities
 * 
 * Converts Google Solar API roofSegmentStats into Three.js-compatible
 * positions, rotations, and dimensions for 3D rendering.
 */

import * as THREE from 'three';

export interface RoofSegment3D {
    id: string;
    position: [number, number, number]; // [x, y, z]
    rotation: [number, number, number]; // Euler angles [x, y, z]
    dimensions: [number, number];       // [width, depth]
    area: number;
    pitch: number;
    azimuth: number;
    sunshineHours: number;
    color: string; // heatmap color based on sunshine
}

interface SolarRoofSegment {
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
}

/**
 * Convert degrees to radians
 */
function degToRad(degrees: number): number {
    return degrees * (Math.PI / 180);
}

/**
 * Convert lat/lng difference to approximate meters
 * Uses simple equirectangular approximation (good enough for building scale)
 */
function latLngToMeters(
    lat1: number, lng1: number,
    lat2: number, lng2: number
): { dx: number; dz: number } {
    const R = 6371000; // Earth radius in meters
    const dLat = degToRad(lat2 - lat1);
    const dLng = degToRad(lng2 - lng1);
    const avgLat = degToRad((lat1 + lat2) / 2);

    return {
        dx: dLng * R * Math.cos(avgLat), // East-West (X axis)
        dz: -dLat * R,                    // North-South (Z axis, negative = north)
    };
}

/**
 * Get a heatmap color based on sunshine hours (green = best, red = worst)
 */
function getSunshineColor(hours: number, maxHours: number): string {
    const ratio = Math.min(hours / maxHours, 1);
    // Interpolate from red (low sun) → yellow → green (high sun)
    if (ratio < 0.5) {
        const t = ratio * 2;
        return `rgb(${Math.round(255)}, ${Math.round(t * 255)}, 0)`;
    } else {
        const t = (ratio - 0.5) * 2;
        return `rgb(${Math.round((1 - t) * 255)}, 255, 0)`;
    }
}

/**
 * Convert Solar API roof segments to Three.js-ready geometry data
 */
export function convertRoofSegments(
    roofSegmentStats: SolarRoofSegment[],
    buildingCenter: { latitude: number; longitude: number }
): RoofSegment3D[] {
    if (!roofSegmentStats || roofSegmentStats.length === 0) return [];

    // Find max sunshine for color normalization
    const maxSunshine = Math.max(
        ...roofSegmentStats.map(s => s.stats.sunshineQuantiles?.[5] || 0)
    );

    return roofSegmentStats.map((segment, index) => {
        // Calculate segment dimensions from bounding box
        const bbox = segment.boundingBox;
        const { dx: width, dz: depth } = latLngToMeters(
            bbox.sw.latitude, bbox.sw.longitude,
            bbox.ne.latitude, bbox.ne.longitude
        );

        // Calculate position offset from building center
        const { dx: offsetX, dz: offsetZ } = latLngToMeters(
            buildingCenter.latitude, buildingCenter.longitude,
            segment.center.latitude, segment.center.longitude
        );

        // Calculate height based on pitch and position
        const pitchRad = degToRad(segment.pitchDegrees);
        const heightOffset = Math.abs(depth) * 0.5 * Math.sin(pitchRad);

        // Azimuth: 0° = North, 90° = East, 180° = South, 270° = West
        // Three.js Y rotation: 0 = facing +Z (South in our coord system)
        const azimuthRad = degToRad(segment.azimuthDegrees);

        const sunshineHours = segment.stats.sunshineQuantiles?.[5] || 0;

        return {
            id: `segment-${index}`,
            position: [offsetX, heightOffset + 2, offsetZ] as [number, number, number],
            rotation: [pitchRad, -azimuthRad + Math.PI, 0] as [number, number, number],
            dimensions: [Math.abs(width), Math.abs(depth)] as [number, number],
            area: segment.stats.areaMeters2,
            pitch: segment.pitchDegrees,
            azimuth: segment.azimuthDegrees,
            sunshineHours,
            color: getSunshineColor(sunshineHours, maxSunshine),
        };
    });
}

/**
 * Generate a simple building base (rectangular box) from the overall bounding box
 */
export function generateBuildingBase(
    boundingBox: {
        sw: { latitude: number; longitude: number };
        ne: { latitude: number; longitude: number };
    }
): { width: number; depth: number; height: number } {
    const { dx, dz } = latLngToMeters(
        boundingBox.sw.latitude, boundingBox.sw.longitude,
        boundingBox.ne.latitude, boundingBox.ne.longitude
    );

    return {
        width: Math.abs(dx),
        depth: Math.abs(dz),
        height: 3, // Default wall height in meters
    };
}
