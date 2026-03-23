// Board solver using backtracking algorithm

import type { Tile } from './types.js';

export class BoardSolver {
    /**
     * Check if a board configuration is solvable
     */
    static isSolvable(board: Tile[]): boolean {
        // Deep clone to avoid modifying original
        const testBoard = board.map(tile => ({ ...tile }));
        return this.solveRecursive(testBoard);
    }

    /**
     * Recursive backtracking solver
     */
    private static solveRecursive(board: Tile[]): boolean {
        // Base case: all tiles matched
        const remaining = board.filter(t => !t.matched);
        if (remaining.length === 0) {
            return true;
        }

        // Find all free tiles
        const freeTiles = remaining.filter(t => this.isTileFree(t, board));

        // No free tiles but tiles remain = unsolvable
        if (freeTiles.length === 0) {
            return false;
        }

        // Try matching each pair of free tiles with same symbol
        for (let i = 0; i < freeTiles.length; i++) {
            for (let j = i + 1; j < freeTiles.length; j++) {
                if (freeTiles[i].symbol === freeTiles[j].symbol) {
                    // Try removing this pair
                    const tile1 = freeTiles[i];
                    const tile2 = freeTiles[j];

                    // Mark as matched
                    tile1.matched = true;
                    tile2.matched = true;

                    // Recursively try to solve the rest
                    if (this.solveRecursive(board)) {
                        // Restore for other attempts (backtracking)
                        tile1.matched = false;
                        tile2.matched = false;
                        return true;
                    }

                    // Backtrack
                    tile1.matched = false;
                    tile2.matched = false;
                }
            }
        }

        // No valid solution found
        return false;
    }

    /**
     * Check if a tile is free to be removed
     */
    static isTileFree(tile: Tile, board: Tile[]): boolean {
        // Check if covered by another tile
        const hasTileOnTop = board.some(t =>
            !t.matched &&
            t.layer === tile.layer + 1 &&
            Math.abs(t.row - tile.row) <= 0 &&
            Math.abs(t.col - tile.col) <= 0
        );

        if (hasTileOnTop) return false;

        // Check if left side is free
        const leftBlocked = board.some(t =>
            !t.matched &&
            t.layer === tile.layer &&
            t.row === tile.row &&
            t.col === tile.col - 1
        );

        // Check if right side is free
        const rightBlocked = board.some(t =>
            !t.matched &&
            t.layer === tile.layer &&
            t.row === tile.row &&
            t.col === tile.col + 1
        );

        return !leftBlocked || !rightBlocked;
    }

    /**
     * Check if there are any valid moves available
     */
    static hasValidMoves(board: Tile[]): boolean {
        const freeTiles = board.filter(t => !t.matched && this.isTileFree(t, board));

        for (let i = 0; i < freeTiles.length; i++) {
            for (let j = i + 1; j < freeTiles.length; j++) {
                if (freeTiles[i].symbol === freeTiles[j].symbol) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Count available matching pairs
     */
    static countAvailableMatches(board: Tile[]): number {
        const freeTiles = board.filter(t => !t.matched && this.isTileFree(t, board));
        let count = 0;

        for (let i = 0; i < freeTiles.length; i++) {
            for (let j = i + 1; j < freeTiles.length; j++) {
                if (freeTiles[i].symbol === freeTiles[j].symbol) {
                    count++;
                }
            }
        }
        return count;
    }

    /**
     * Find a hint (first available matching pair)
     */
    static findHint(board: Tile[]): [Tile, Tile] | null {
        const freeTiles = board.filter(t => !t.matched && this.isTileFree(t, board));

        for (let i = 0; i < freeTiles.length; i++) {
            for (let j = i + 1; j < freeTiles.length; j++) {
                if (freeTiles[i].symbol === freeTiles[j].symbol) {
                    return [freeTiles[i], freeTiles[j]];
                }
            }
        }
        return null;
    }
}
