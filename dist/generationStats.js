// Statistics tracker for board generation
import { setText } from './utils.js';
const STORAGE_KEY = 'mahjong-gen-stats';
const MAX_HISTORY = 100;
export class StatsTracker {
    constructor() {
        this.history = [];
        this.load();
    }
    /**
     * Record a new generation attempt
     */
    record(attempts, timeMs) {
        const stats = {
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
    updateDisplay() {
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
    setStatus(status) {
        setText('gen-status', status);
    }
    /**
     * Reset all statistics
     */
    reset() {
        if (confirm('Reset all generation statistics?')) {
            this.history = [];
            this.save();
            this.updateDisplay();
        }
    }
    /**
     * Save to localStorage
     */
    save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.history));
    }
    /**
     * Load from localStorage
     */
    load() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            this.history = JSON.parse(stored);
        }
    }
}
