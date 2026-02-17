'use client';

/**
 * RoofModel Component
 * 
 * Renders each roof segment as a tilted 3D plane using data
 * from the Google Solar API roofSegmentStats.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { convertRoofSegments, generateBuildingBase, RoofSegment3D } from '@/lib/three/roofGeometry';
import { ROOF_MATERIALS, RoofMaterialType } from '@/lib/three/materials';
import { useRoofTexture } from '@/hooks/useRoofTexture';
import { calculateUVCoordinates } from '@/lib/three/textureLoader';

interface RoofModelProps {
    solarData: {
        center: { latitude: number; longitude: number };
        boundingBox: {
            sw: { latitude: number; longitude: number };
            ne: { latitude: number; longitude: number };
        };
        solarPotential: {
            roofSegmentStats: Array<{
                pitchDegrees: number;
                azimuthDegrees: number;
                stats: {
                    areaMeters2: number;
                    sunshineQuantiles: number[];
                    groundAreaMeters2: number;
                };
                center: { latitude: number; longitude: number };
                boundingBox: {
                    sw: { latitude: number; longitude: number };
                    ne: { latitude: number; longitude: number };
                };
            }>;
            maxSunshineHoursPerYear: number;
            wholeRoofStats: { areaMeters2: number };
        };
    };
    materialType: RoofMaterialType;
    showHeatmap: boolean;
    imageryData: {
        rgbUrl?: string;
        dsmUrl?: string;
        maskUrl?: string;
        imageryDate?: { year: number; month: number; day: number };
        imageryQuality?: string;
    } | null;
}

function RoofSegmentMesh({
    segment,
    materialType,
    showHeatmap,
    texture,
    uvCoords,
}: {
    segment: RoofSegment3D;
    materialType: RoofMaterialType;
    showHeatmap: boolean;
    texture?: THREE.Texture | null;
    uvCoords?: { uMin: number; vMin: number; uMax: number; vMax: number };
}) {
    const meshRef = useRef<THREE.Mesh>(null);
    const mat = ROOF_MATERIALS[materialType];

    // Apply UV coordinates to geometry if texture is available
    const geometry = useMemo(() => {
        const geom = new THREE.PlaneGeometry(segment.dimensions[0], segment.dimensions[1]);

        if (texture && uvCoords) {
            // Set UV coordinates for texture mapping
            const uvAttribute = geom.attributes.uv;
            const uvArray = uvAttribute.array as Float32Array;

            // PlaneGeometry has 4 vertices in this order: bottom-left, bottom-right, top-left, top-right
            // Map to our UV coordinates
            uvArray[0] = uvCoords.uMin; uvArray[1] = uvCoords.vMax; // bottom-left
            uvArray[2] = uvCoords.uMax; uvArray[3] = uvCoords.vMax; // bottom-right
            uvArray[4] = uvCoords.uMin; uvArray[5] = uvCoords.vMin; // top-left
            uvArray[6] = uvCoords.uMax; uvArray[7] = uvCoords.vMin; // top-right

            uvAttribute.needsUpdate = true;
        }

        return geom;
    }, [segment.dimensions, texture, uvCoords]);

    return (
        <mesh
            ref={meshRef}
            position={segment.position}
            rotation={segment.rotation}
            castShadow
            receiveShadow
            geometry={geometry}
        >
            <meshStandardMaterial
                map={texture || undefined}
                color={showHeatmap ? segment.color : (texture ? '#ffffff' : mat.color)}
                roughness={mat.roughness}
                metalness={mat.metalness}
                side={THREE.DoubleSide}
                // Blend texture with material color when material switcher is active
                emissive={texture && materialType !== 'asphalt' ? mat.color : undefined}
                emissiveIntensity={texture && materialType !== 'asphalt' ? 0.2 : 0}
            />
        </mesh>
    );
}

export default function RoofModel({ solarData, materialType, showHeatmap, imageryData }: RoofModelProps) {
    console.log('[RoofModel] Imagery data:', imageryData);

    // Load satellite imagery texture
    const { texture, loading: textureLoading } = useRoofTexture(imageryData?.rgbUrl);

    const segments = useMemo(() => {
        if (!solarData?.solarPotential?.roofSegmentStats) return [];
        return convertRoofSegments(
            solarData.solarPotential.roofSegmentStats,
            solarData.center
        );
    }, [solarData]);

    const buildingBase = useMemo(() => {
        if (!solarData?.boundingBox) return null;
        return generateBuildingBase(solarData.boundingBox);
    }, [solarData]);

    // Calculate UV coordinates for each segment
    const segmentUVs = useMemo(() => {
        if (!texture || !solarData?.boundingBox || !solarData?.solarPotential?.roofSegmentStats) {
            return [];
        }

        return solarData.solarPotential.roofSegmentStats.map((segment) => {
            return calculateUVCoordinates(segment.boundingBox, solarData.boundingBox);
        });
    }, [texture, solarData]);

    if (textureLoading) {
        console.log('[RoofModel] Loading texture...');
    }

    return (
        <group>
            {/* Building base (walls) */}
            {buildingBase && (
                <mesh position={[0, buildingBase.height / 2, 0]} receiveShadow>
                    <boxGeometry args={[buildingBase.width, buildingBase.height, buildingBase.depth]} />
                    <meshStandardMaterial
                        color="#e8e0d4"
                        roughness={0.8}
                        metalness={0.0}
                    />
                </mesh>
            )}

            {/* Roof segments */}
            {segments.map((segment, index) => (
                <RoofSegmentMesh
                    key={segment.id}
                    segment={segment}
                    materialType={materialType}
                    showHeatmap={showHeatmap}
                    texture={texture}
                    uvCoords={segmentUVs[index]}
                />
            ))}

            {/* Ground plane */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
                <planeGeometry args={[60, 60]} />
                <meshStandardMaterial color="#2d5a27" roughness={1} />
            </mesh>
        </group>
    );
}
