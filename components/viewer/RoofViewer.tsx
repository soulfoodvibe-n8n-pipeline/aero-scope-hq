'use client';

/**
 * RoofViewer Component
 * 
 * Interactive 3D roof viewer using React Three Fiber.
 * Simplified to avoid WebGL context issues.
 */

import { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import RoofModel from './RoofModel';
import SolarPanels from './SolarPanels';
import MaterialSwitcher from './MaterialSwitcher';
import { RoofMaterialType } from '@/lib/three/materials';

interface RoofViewerProps {
    solarData: Record<string, unknown>;
    imageryData: {
        rgbUrl?: string;
        dsmUrl?: string;
        maskUrl?: string;
        imageryDate?: { year: number; month: number; day: number };
        imageryQuality?: string;
    } | null;
}

export default function RoofViewer({ solarData, imageryData }: RoofViewerProps) {
    const [materialType, setMaterialType] = useState<RoofMaterialType>('asphalt');
    const [showHeatmap, setShowHeatmap] = useState(false);
    const [showPanels, setShowPanels] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Delay mount to avoid React strict mode double-context creation
    useEffect(() => {
        const timer = setTimeout(() => setMounted(true), 100);
        return () => clearTimeout(timer);
    }, []);

    const data = solarData as any;
    if (!data?.solarPotential?.roofSegmentStats?.length) {
        return (
            <div className="aspect-video bg-surface rounded-2xl flex items-center justify-center border-2 border-dashed border-border">
                <div className="text-center">
                    <div className="text-6xl mb-4">📊</div>
                    <h3 className="text-xl font-bold text-foreground mb-2">No Roof Data</h3>
                    <p className="text-muted-foreground">No roof segments found in solar data</p>
                </div>
            </div>
        );
    }

    if (!mounted) {
        return (
            <div className="aspect-video bg-gradient-to-b from-sky-200 to-sky-400 rounded-2xl flex items-center justify-center">
                <div className="text-center">
                    <div className="text-4xl mb-3 animate-spin">⚙️</div>
                    <p className="text-slate-700 text-sm font-medium">Initializing 3D Engine...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative aspect-video rounded-2xl overflow-hidden border border-border">
            <Canvas
                camera={{ position: [20, 15, 20], fov: 45, near: 0.1, far: 200 }}
                gl={{
                    antialias: true,
                    powerPreference: 'default',
                    failIfMajorPerformanceCaveat: false,
                }}
                dpr={1}
                style={{ background: 'linear-gradient(180deg, #87ceeb 0%, #b0d4f1 50%, #d4e8c2 100%)' }}
            >
                {/* Simple lighting — no Environment HDR */}
                <ambientLight intensity={0.6} />
                <directionalLight position={[10, 20, 10]} intensity={1.0} />
                <directionalLight position={[-5, 10, -5]} intensity={0.3} />
                <directionalLight position={[0, 15, 0]} intensity={0.2} color="#87ceeb" />

                {/* Roof Model */}
                <RoofModel
                    solarData={data}
                    materialType={materialType}
                    showHeatmap={showHeatmap}
                    imageryData={imageryData}
                />

                {/* Solar Panels */}
                <SolarPanels
                    solarData={data}
                    visible={showPanels}
                />

                {/* Controls */}
                <OrbitControls
                    makeDefault
                    enablePan
                    enableZoom
                    enableRotate
                    maxPolarAngle={Math.PI / 2.1}
                    minDistance={5}
                    maxDistance={80}
                    target={[0, 2, 0]}
                />
            </Canvas>

            {/* Material Controls */}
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
