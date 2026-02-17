/**
 * Roof Material Definitions
 * 
 * PBR materials for the 3D roof viewer:
 * - Asphalt Shingle (default)
 * - Standing Seam Metal
 * - Clay/Concrete Tile
 */

export type RoofMaterialType = 'asphalt' | 'metal' | 'tile';

export interface MaterialConfig {
    name: string;
    label: string;
    emoji: string;
    color: string;
    roughness: number;
    metalness: number;
    description: string;
}

export const ROOF_MATERIALS: Record<RoofMaterialType, MaterialConfig> = {
    asphalt: {
        name: 'asphalt',
        label: 'Asphalt Shingle',
        emoji: '🪨',
        color: '#3a3a3a',
        roughness: 0.9,
        metalness: 0.0,
        description: 'Standard 3-tab or architectural shingles',
    },
    metal: {
        name: 'metal',
        label: 'Standing Seam Metal',
        emoji: '🔩',
        color: '#8a9aa5',
        roughness: 0.2,
        metalness: 0.85,
        description: '26-gauge galvalume or aluminum panels',
    },
    tile: {
        name: 'tile',
        label: 'Clay / Concrete Tile',
        emoji: '🧱',
        color: '#b35c3a',
        roughness: 0.65,
        metalness: 0.0,
        description: 'S-tile or flat concrete tile',
    },
};

export const MATERIAL_OPTIONS = Object.values(ROOF_MATERIALS);
