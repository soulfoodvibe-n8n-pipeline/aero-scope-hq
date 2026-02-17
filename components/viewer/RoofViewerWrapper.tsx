'use client';

/**
 * RoofViewerWrapper
 * 
 * Client-side wrapper that dynamically imports the Three.js viewer
 * to avoid SSR issues with WebGL.
 */

import dynamic from 'next/dynamic';

const RoofViewer = dynamic(() => import('./RoofViewer'), {
    ssr: false,
    loading: () => (
        <div className="aspect-video bg-surface rounded-2xl flex items-center justify-center border border-border">
            <div className="text-center">
                <div className="text-4xl mb-3 animate-spin">⚙️</div>
                <p className="text-muted-foreground text-sm">Loading 3D Viewer...</p>
            </div>
        </div>
    ),
});

interface RoofViewerWrapperProps {
    solarData: Record<string, unknown> | null;
    imageryData: {
        rgbUrl?: string;
        dsmUrl?: string;
        maskUrl?: string;
        imageryDate?: { year: number; month: number; day: number };
        imageryQuality?: string;
    } | null;
}

export default function RoofViewerWrapper({ solarData, imageryData }: RoofViewerWrapperProps) {
    if (!solarData) {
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

    return <RoofViewer solarData={solarData} imageryData={imageryData} />;
}
