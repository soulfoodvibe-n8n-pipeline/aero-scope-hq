'use client';

/**
 * MaterialSwitcher Component
 * 
 * HTML overlay buttons for switching roof material appearance.
 * Sits on top of the 3D canvas.
 */

import { MATERIAL_OPTIONS, RoofMaterialType } from '@/lib/three/materials';

interface MaterialSwitcherProps {
    activeMaterial: RoofMaterialType;
    onMaterialChange: (material: RoofMaterialType) => void;
    showHeatmap: boolean;
    onHeatmapToggle: () => void;
    showPanels: boolean;
    onPanelsToggle: () => void;
}

export default function MaterialSwitcher({
    activeMaterial,
    onMaterialChange,
    showHeatmap,
    onHeatmapToggle,
    showPanels,
    onPanelsToggle,
}: MaterialSwitcherProps) {
    return (
        <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap gap-2 items-center justify-between">
            {/* Material Buttons */}
            <div className="flex gap-2">
                {MATERIAL_OPTIONS.map((mat) => (
                    <button
                        key={mat.name}
                        onClick={() => onMaterialChange(mat.name as RoofMaterialType)}
                        className={`
              px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200
              ${activeMaterial === mat.name
                                ? 'bg-accent text-white shadow-lg scale-105'
                                : 'bg-surface/90 text-foreground hover:bg-surface backdrop-blur-sm border border-border'
                            }
            `}
                        title={mat.description}
                    >
                        {mat.emoji} {mat.label}
                    </button>
                ))}
            </div>

            {/* Toggle Buttons */}
            <div className="flex gap-2">
                <button
                    onClick={onHeatmapToggle}
                    className={`
            px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200
            ${showHeatmap
                            ? 'bg-orange-500 text-white shadow-lg'
                            : 'bg-surface/90 text-foreground hover:bg-surface backdrop-blur-sm border border-border'
                        }
          `}
                >
                    🌡️ Heatmap
                </button>
                <button
                    onClick={onPanelsToggle}
                    className={`
            px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200
            ${showPanels
                            ? 'bg-blue-500 text-white shadow-lg'
                            : 'bg-surface/90 text-foreground hover:bg-surface backdrop-blur-sm border border-border'
                        }
          `}
                >
                    ☀️ Panels
                </button>
            </div>
        </div>
    );
}
