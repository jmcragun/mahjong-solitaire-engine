// Layout management - CRUD operations for layouts
const STORAGE_KEY = 'mahjong-layouts';
const DEFAULT_LAYOUT = {
    name: 'Simple Turtle',
    pattern: [
        [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
        [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
        [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
    ],
    isDefault: true
};
export class LayoutManager {
    constructor() {
        this.layouts = [];
        this.selectedLayoutName = 'Simple Turtle';
        this.load();
    }
    /**
     * Get all layouts
     */
    getAll() {
        return this.layouts;
    }
    /**
     * Get the currently selected layout
     */
    getSelected() {
        return this.layouts.find(l => l.name === this.selectedLayoutName);
    }
    /**
     * Get selected layout name
     */
    getSelectedName() {
        return this.selectedLayoutName;
    }
    /**
     * Select a layout by name
     */
    select(name) {
        this.selectedLayoutName = name;
        this.notifyChange();
    }
    /**
     * Add a new custom layout
     */
    add(layout) {
        // Check if name already exists
        if (this.layouts.some(l => l.name === layout.name)) {
            return false;
        }
        this.layouts.push(layout);
        this.save();
        this.notifyChange();
        return true;
    }
    /**
     * Delete a layout by name
     */
    delete(name) {
        const layout = this.layouts.find(l => l.name === name);
        // Can't delete default layouts
        if (!layout || layout.isDefault) {
            return false;
        }
        this.layouts = this.layouts.filter(l => l.name !== name);
        // If deleted layout was selected, select default
        if (this.selectedLayoutName === name) {
            this.selectedLayoutName = 'Simple Turtle';
        }
        this.save();
        this.notifyChange();
        return true;
    }
    /**
     * Validate a layout pattern
     */
    static validate(pattern) {
        const tileCount = pattern.flat().filter(cell => cell === 1).length;
        if (tileCount < 2) {
            return { valid: false, error: 'Layout must have at least 2 tiles!' };
        }
        if (tileCount % 2 !== 0) {
            return { valid: false, error: 'Layout must have an even number of tiles!' };
        }
        return { valid: true };
    }
    /**
     * Register a callback for when layouts change
     */
    onChange(callback) {
        this.onChangeCallback = callback;
    }
    /**
     * Save layouts to localStorage
     */
    save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.layouts));
    }
    /**
     * Load layouts from localStorage
     */
    load() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                this.layouts = JSON.parse(stored);
                // If empty or invalid, reset to default
                if (!Array.isArray(this.layouts) || this.layouts.length === 0) {
                    this.layouts = [DEFAULT_LAYOUT];
                    this.save();
                }
            }
            catch (e) {
                // If parsing fails, reset to default
                console.warn('Failed to parse layouts from localStorage:', e);
                this.layouts = [DEFAULT_LAYOUT];
                this.save();
            }
        }
        else {
            this.layouts = [DEFAULT_LAYOUT];
            this.save();
        }
        // Ensure selected layout exists in loaded layouts
        if (!this.layouts.some(l => l.name === this.selectedLayoutName)) {
            // Fall back to first layout if selected one doesn't exist
            this.selectedLayoutName = this.layouts[0]?.name || 'Simple Turtle';
        }
    }
    /**
     * Notify listeners of changes
     */
    notifyChange() {
        if (this.onChangeCallback) {
            this.onChangeCallback();
        }
    }
}
