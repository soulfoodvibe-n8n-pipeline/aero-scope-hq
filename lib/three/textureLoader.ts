/**
 * Texture Loading Utilities
 * 
 * Loads and processes satellite imagery from Google Solar API.
 * Handles GeoTIFF format conversion to Three.js textures.
 */

import * as THREE from 'three';
import { fromUrl } from 'geotiff';

/**
 * Load GeoTIFF image from URL and convert to Three.js texture
 */
export async function loadGeoTiffTexture(url: string): Promise<THREE.Texture | null> {
    try {
        console.log('[TextureLoader] Loading GeoTIFF from:', url);

        // Fetch and parse GeoTIFF
        const tiff = await fromUrl(url);
        const image = await tiff.getImage();

        // Get raster data
        const width = image.getWidth();
        const height = image.getHeight();
        const rasters = await image.readRasters();

        console.log('[TextureLoader] GeoTIFF dimensions:', { width, height });

        // Create canvas to convert to texture
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            throw new Error('Failed to get canvas context');
        }

        // Create ImageData from raster data
        const imageData = ctx.createImageData(width, height);
        const data = imageData.data;

        // GeoTIFF typically has 3 or 4 bands (RGB or RGBA)
        const numBands = rasters.length;

        for (let i = 0; i < width * height; i++) {
            const pixelIndex = i * 4;

            // Red channel
            data[pixelIndex] = rasters[0][i];
            // Green channel
            data[pixelIndex + 1] = numBands > 1 ? rasters[1][i] : rasters[0][i];
            // Blue channel
            data[pixelIndex + 2] = numBands > 2 ? rasters[2][i] : rasters[0][i];
            // Alpha channel
            data[pixelIndex + 3] = numBands > 3 ? rasters[3][i] : 255;
        }

        ctx.putImageData(imageData, 0, 0);

        // Create Three.js texture from canvas
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;

        console.log('[TextureLoader] Texture created successfully');
        return texture;

    } catch (error) {
        console.error('[TextureLoader] Failed to load GeoTIFF:', error);
        return null;
    }
}

/**
 * Calculate UV coordinates for a roof segment based on its bounding box
 * relative to the overall building bounding box
 */
export function calculateUVCoordinates(
    segmentBBox: {
        sw: { latitude: number; longitude: number };
        ne: { latitude: number; longitude: number };
    },
    buildingBBox: {
        sw: { latitude: number; longitude: number };
        ne: { latitude: number; longitude: number };
    }
): { uMin: number; vMin: number; uMax: number; vMax: number } {
    // Normalize segment coordinates relative to building bounds
    const buildingWidth = buildingBBox.ne.longitude - buildingBBox.sw.longitude;
    const buildingHeight = buildingBBox.ne.latitude - buildingBBox.sw.latitude;

    const uMin = (segmentBBox.sw.longitude - buildingBBox.sw.longitude) / buildingWidth;
    const uMax = (segmentBBox.ne.longitude - buildingBBox.sw.longitude) / buildingWidth;

    // V coordinates are flipped (texture origin is top-left, geo is bottom-left)
    const vMin = 1 - (segmentBBox.ne.latitude - buildingBBox.sw.latitude) / buildingHeight;
    const vMax = 1 - (segmentBBox.sw.latitude - buildingBBox.sw.latitude) / buildingHeight;

    return { uMin, vMin, uMax, vMax };
}
