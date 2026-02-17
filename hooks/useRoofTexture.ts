'use client';

/**
 * useRoofTexture Hook
 * 
 * Loads satellite imagery texture for the 3D roof viewer.
 */

import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { loadGeoTiffTexture } from '@/lib/three/textureLoader';

export function useRoofTexture(rgbUrl: string | undefined) {
    const [texture, setTexture] = useState<THREE.Texture | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!rgbUrl) {
            setTexture(null);
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(null);

        loadGeoTiffTexture(rgbUrl)
            .then((loadedTexture) => {
                if (!cancelled) {
                    setTexture(loadedTexture);
                    setLoading(false);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    console.error('[useRoofTexture] Error loading texture:', err);
                    setError(err.message);
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
            // Dispose texture on cleanup
            if (texture) {
                texture.dispose();
            }
        };
    }, [rgbUrl]);

    return { texture, loading, error };
}
