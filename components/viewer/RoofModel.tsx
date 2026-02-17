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
}: {
    segment: RoofSegment3D;
    materialType: RoofMaterialType;
    showHeatmap: boolean;
}) {
    const meshRef = useRef<THREE.Mesh>(null);
    const mat = ROOF_MATERIALS[materialType];

    return (
        <mesh
            ref={meshRef}
            position={segment.position}
            rotation={segment.rotation}
            castShadow
            receiveShadow
        >
            <planeGeometry args={[segment.dimensions[0], segment.dimensions[1]]} />
            <meshStandardMaterial
                color={showHeatmap ? segment.color : mat.color}
                roughness={mat.roughness}
                metalness={mat.metalness}
                side={THREE.DoubleSide}
            />
        </mesh>
    );
}

export default function RoofModel({ solarData, materialType, showHeatmap, imageryData }: RoofModelProps) {
    console.log('[RoofModel] Imagery data:', imageryData);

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
            {segments.map((segment) => (
                <RoofSegmentMesh
                    key={segment.id}
                    segment={segment}
                    materialType={materialType}
                    showHeatmap={showHeatmap}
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
