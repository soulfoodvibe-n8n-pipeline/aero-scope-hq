'use client';

/**
 * SolarPanels Component
 * 
 * Renders translucent blue solar panels on top of roof segments.
 * Uses roofSegmentStats to position panels correctly.
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import { convertRoofSegments } from '@/lib/three/roofGeometry';

interface SolarPanelsProps {
    solarData: {
        center: { latitude: number; longitude: number };
        solarPotential: {
            maxArrayPanelsCount: number;
            panelCapacityWatts?: number;
            panelHeightMeters?: number;
            panelWidthMeters?: number;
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
        };
    };
    visible: boolean;
}

const PANEL_WIDTH = 1.0;  // meters (standard panel width)
const PANEL_HEIGHT = 1.7;  // meters (standard panel height)
const PANEL_GAP = 0.15;    // gap between panels

export default function SolarPanels({ solarData, visible }: SolarPanelsProps) {
    const panels = useMemo(() => {
        if (!visible || !solarData?.solarPotential?.roofSegmentStats) return [];

        const segments = convertRoofSegments(
            solarData.solarPotential.roofSegmentStats,
            solarData.center
        );

        const allPanels: Array<{
            id: string;
            position: [number, number, number];
            rotation: [number, number, number];
        }> = [];

        const maxPanels = solarData.solarPotential.maxArrayPanelsCount || 0;
        let panelCount = 0;

        // Distribute panels across roof segments
        for (const segment of segments) {
            if (panelCount >= maxPanels) break;

            const [segW, segD] = segment.dimensions;
            const cols = Math.floor(segW / (PANEL_WIDTH + PANEL_GAP));
            const rows = Math.floor(segD / (PANEL_HEIGHT + PANEL_GAP));

            for (let row = 0; row < rows && panelCount < maxPanels; row++) {
                for (let col = 0; col < cols && panelCount < maxPanels; col++) {
                    // Calculate panel position relative to segment center
                    const localX = (col - (cols - 1) / 2) * (PANEL_WIDTH + PANEL_GAP);
                    const localZ = (row - (rows - 1) / 2) * (PANEL_HEIGHT + PANEL_GAP);

                    // Use the same rotation as the roof segment
                    const euler = new THREE.Euler(...segment.rotation);
                    const offset = new THREE.Vector3(localX, 0.05, localZ);
                    offset.applyEuler(euler);

                    allPanels.push({
                        id: `panel-${panelCount}`,
                        position: [
                            segment.position[0] + offset.x,
                            segment.position[1] + offset.y,
                            segment.position[2] + offset.z,
                        ],
                        rotation: segment.rotation,
                    });

                    panelCount++;
                }
            }
        }

        return allPanels;
    }, [solarData, visible]);

    if (!visible) return null;

    return (
        <group>
            {panels.map((panel) => (
                <mesh
                    key={panel.id}
                    position={panel.position}
                    rotation={panel.rotation}
                >
                    <planeGeometry args={[PANEL_WIDTH, PANEL_HEIGHT]} />
                    <meshStandardMaterial
                        color="#1a3a5c"
                        roughness={0.15}
                        metalness={0.9}
                        transparent
                        opacity={0.85}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            ))}

            {/* Panel frame outlines */}
            {panels.map((panel) => (
                <mesh
                    key={`frame-${panel.id}`}
                    position={[panel.position[0], panel.position[1] + 0.01, panel.position[2]]}
                    rotation={panel.rotation}
                >
                    <planeGeometry args={[PANEL_WIDTH + 0.04, PANEL_HEIGHT + 0.04]} />
                    <meshStandardMaterial
                        color="#c0c0c0"
                        roughness={0.3}
                        metalness={0.8}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            ))}
        </group>
    );
}
