// Statistics tracker for board generation

import type { GenerationStats } from './types.js';
import { setText } from './utils.js';

const STORAGE_KEY = 'mahjong-gen-stats';
const MAX_HISTORY = 100;

export class StatsTracker {
    private history: GenerationStats[] = [];

    constructor() {
        this.load();
    }

    /**
     * Record a new generation attempt
     */
    record(attempts: number, timeMs: number): void {
        const stats: GenerationStats = {
            attempts,
            timeMs,
            timestamp: Date.now()
        };

        this.history.push(stats);

        // Keep only last MAX_HISTORY generations
        if (this.history.length > MAX_HISTORY) {
            this.history.shift();
        }

        this.save();
        this.updateDisplay();
    }

    /**
     * Update the stats display in the UI
     */
    updateDisplay(): void {
        if (this.history.length === 0) {
            setText('last-attempts', '-');
            setText('last-time', '-');
            setText('avg-attempts', '-');
            setText('total-games', '0');
            return;
        }

        const last = this.history[this.history.length - 1];
        const avgAttempts = this.history.reduce((sum, s) => sum + s.attempts, 0) / this.history.length;

        setText('last-attempts', `${last.attempts} attempt${last.attempts !== 1 ? 's' : ''}`);
        setText('last-time', `${last.timeMs}ms`);
        setText('avg-attempts', avgAttempts.toFixed(1));
        setText('total-games', this.history.length.toString());
    }

    /**
     * Update generation status message
     */
    setStatus(status: string): void {
        setText('gen-status', status);
    }

    /**
     * Reset all statistics
     */
    reset(): void {
        if (confirm('Reset all generation statistics?')) {
            this.history = [];
            this.save();
            this.updateDisplay();
        }
    }

    /**
     * Save to localStorage
     */
    private save(): void {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.history));
    }

    /**
     * Load from localStorage
     */
    private load(): void {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            this.history = JSON.parse(stored);
        }
    }
}
