'use client';

/**
 * RoofViewer Component
 * 
 * Main 3D viewer wrapping React Three Fiber canvas.
 * Features:
 * - Interactive orbit controls (rotate, zoom, pan)
 * - Material switching (Asphalt / Metal / Tile)
 * - Sunshine heatmap toggle
 * - Solar panel overlay toggle
 */

import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import RoofModel from './RoofModel';
import SolarPanels from './SolarPanels';
import MaterialSwitcher from './MaterialSwitcher';
import { RoofMaterialType } from '@/lib/three/materials';

interface RoofViewerProps {
    solarData: Record<string, unknown>;
}

function LoadingFallback() {
    return (
        <mesh>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#666" wireframe />
        </mesh>
    );
}

export default function RoofViewer({ solarData }: RoofViewerProps) {
    const [materialType, setMaterialType] = useState<RoofMaterialType>('asphalt');
    const [showHeatmap, setShowHeatmap] = useState(false);
    const [showPanels, setShowPanels] = useState(false);

    if (!solarData?.solarPotential) {
        return (
            <div className="aspect-video bg-surface rounded-2xl flex items-center justify-center border-2 border-dashed border-border">
                <div className="text-center">
                    <div className="text-6xl mb-4">📊</div>
                    <h3 className="text-xl font-bold text-foreground mb-2">No Solar Data</h3>
                    <p className="text-muted-foreground">Solar data not available for this property</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative aspect-video rounded-2xl overflow-hidden border border-border bg-gradient-to-b from-sky-200 to-sky-400">
            <Canvas
                camera={{ position: [20, 20, 20], fov: 45 }}
                shadows
                gl={{ antialias: true }}
            >
                {/* Lighting */}
                <ambientLight intensity={0.4} />
                <directionalLight
                    position={[15, 25, 10]}
                    intensity={1.2}
                    castShadow
                    shadow-mapSize={[2048, 2048]}
                    shadow-camera-far={100}
                    shadow-camera-left={-30}
                    shadow-camera-right={30}
                    shadow-camera-top={30}
                    shadow-camera-bottom={-30}
                />
                <directionalLight position={[-10, 10, -10]} intensity={0.3} />

                {/* Sky Environment */}
                <Environment preset="city" />

                <Suspense fallback={<LoadingFallback />}>
                    {/* Roof Model */}
                    <RoofModel
                        solarData={solarData as Parameters<typeof RoofModel>[0]['solarData']}
                        materialType={materialType}
                        showHeatmap={showHeatmap}
                    />

                    {/* Solar Panels Overlay */}
                    <SolarPanels
                        solarData={solarData as Parameters<typeof SolarPanels>[0]['solarData']}
                        visible={showPanels}
                    />
                </Suspense>

                {/* Contact Shadows */}
                <ContactShadows
                    position={[0, -0.01, 0]}
                    opacity={0.4}
                    scale={60}
                    blur={2}
                    far={20}
                />

                {/* Controls */}
                <OrbitControls
                    makeDefault
                    enablePan
                    enableZoom
                    enableRotate
                    maxPolarAngle={Math.PI / 2.1}
                    minDistance={5}
                    maxDistance={60}
                    target={[0, 2, 0]}
                />
            </Canvas>

            {/* Viewer Controls Overlay */}
            <MaterialSwitcher
                activeMaterial={materialType}
                onMaterialChange={setMaterialType}
                showHeatmap={showHeatmap}
                onHeatmapToggle={() => setShowHeatmap(!showHeatmap)}
                showPanels={showPanels}
                onPanelsToggle={() => setShowPanels(!showPanels)}
            />

            {/* Instructions */}
            <div className="absolute top-3 right-3 z-10 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-lg">
                🖱️ Drag to rotate • Scroll to zoom • Right-click to pan
            </div>
        </div>
    );
}
