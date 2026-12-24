export type Ctl = { keys: Set<string>; joy: { x: number; y: number }; paused: boolean; play: boolean; near: number; sel: number };
export type ShipState = { x: number; z: number; yaw: number };
export const M = { v: 1 }; // 0 when reduced motion is requested
