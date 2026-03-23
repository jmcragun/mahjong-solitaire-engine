// Layout editor UI logic

import type { Layout } from './types.js';
import { LayoutManager } from './layoutManager.js';
import { getElement } from './utils.js';

export class LayoutEditor {
    private editorGrid: boolean[][] = [];
    private isMouseDown: boolean = false;
    private paintMode: boolean = true;
    private layoutManager: LayoutManager;
    private onSaveCallback?: (layout: Layout) => void;

    constructor(layoutManager: LayoutManager) {
        this.layoutManager = layoutManager;
        this.setupEventListeners();
    }

    /**
     * Setup event listeners for editor buttons
     */
    private setupEventListeners(): void {
        const openBtn = getElement('create-layout-btn');
        const saveBtn = getElement('save-layout-btn');
        const cancelBtn = getElement('cancel-layout-btn');

        if (openBtn) {
            openBtn.addEventListener('click', () => this.open());
        }
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.save());
        }
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.close());
        }
    }

    /**
     * Open the layout editor modal
     */
    open(): void {
        // Initialize empty 8x14 grid
        this.editorGrid = Array(8).fill(null).map(() => Array(14).fill(false));
        this.isMouseDown = false;

        const modal = getElement('layout-editor-modal');
        const gridContainer = getElement('layout-grid');

        if (!modal || !gridContainer) return;

        gridContainer.innerHTML = '';

        // Create grid cells
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 14; col++) {
                const cell = this.createGridCell(row, col);
                gridContainer.appendChild(cell);
            }
        }

        // Mouse up anywhere stops painting
        const stopPainting = () => {
            this.isMouseDown = false;
        };

        modal.addEventListener('mouseup', stopPainting);
        modal.addEventListener('mouseleave', stopPainting);

        modal.style.display = 'flex';
    }

    /**
     * Create a single grid cell element
     */
    private createGridCell(row: number, col: number): HTMLElement {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        cell.dataset.row = row.toString();
        cell.dataset.col = col.toString();

        // Mouse down starts painting
        cell.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.isMouseDown = true;
            // Set paint mode based on current cell state (opposite of what it is)
            this.paintMode = !this.editorGrid[row][col];
            this.paintCell(row, col);
        });

        // Mouse enter while down continues painting
        cell.addEventListener('mouseenter', () => {
            if (this.isMouseDown) {
                this.paintCell(row, col);
            }
        });

        return cell;
    }

    /**
     * Paint a cell (toggle it on/off)
     */
    private paintCell(row: number, col: number): void {
        this.editorGrid[row][col] = this.paintMode;

        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell) {
            cell.classList.toggle('active', this.paintMode);
        }
    }

    /**
     * Close the layout editor
     */
    close(): void {
        const modal = getElement('layout-editor-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    /**
     * Save the current layout
     */
    save(): void {
        // Convert boolean grid to number grid
        const pattern = this.editorGrid.map(row => row.map(cell => cell ? 1 : 0));

        // Validate the pattern
        const validation = LayoutManager.validate(pattern);
        if (!validation.valid) {
            alert(validation.error);
            return;
        }

        // Prompt for name
        const name = prompt('Enter a name for this layout:');
        if (!name) return;

        // Create new layout
        const newLayout: Layout = {
            name,
            pattern,
            isDefault: false
        };

        // Try to add it
        const success = this.layoutManager.add(newLayout);
        if (!success) {
            alert('A layout with this name already exists!');
            return;
        }

        this.close();

        // Select and notify if callback registered
        this.layoutManager.select(name);
        if (this.onSaveCallback) {
            this.onSaveCallback(newLayout);
        }
    }

    /**
     * Register callback for when a layout is saved
     */
    onSave(callback: (layout: Layout) => void): void {
        this.onSaveCallback = callback;
    }
}
