// Type definitions for Mahjong Solitaire

export interface TilePosition {
    row: number;
    col: number;
    layer: number;
}

export interface Tile extends TilePosition {
    symbol: string;
    id: number;
    matched: boolean;
}

export interface Layout {
    name: string;
    pattern: number[][];
    isDefault: boolean;
}

export interface GenerationStats {
    attempts: number;
    timeMs: number;
    timestamp: number;
}

export type MessageType = '' | 'win' | 'lose';
