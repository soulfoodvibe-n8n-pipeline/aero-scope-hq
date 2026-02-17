/// <reference types="@react-three/fiber" />

/**
 * React Three Fiber JSX type declarations
 * 
 * This file extends JSX.IntrinsicElements to include
 * Three.js elements used by React Three Fiber.
 */

import { ThreeElements } from '@react-three/fiber';

declare global {
    namespace JSX {
        interface IntrinsicElements extends ThreeElements { }
    }
}
