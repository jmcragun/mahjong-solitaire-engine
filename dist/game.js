// Main game class - coordinates all game logic
import { BoardSolver } from './solver.js';
import { StatsTracker } from './generationStats.js';
import { LayoutManager } from './layoutManager.js';
import { LayoutEditor } from './layoutEditor.js';
import { getElement, querySelector, shuffle } from './utils.js';
export class MahjongGame {
    constructor() {
        // Core game state
        this.board = [];
        this.selectedTile = null;
        this.pairsFound = 0;
        this.tilesRemaining = 0;
        this.reshufflesUsed = 0;
        // Settings
        this.guaranteeSolvable = false;
        // Tile symbols (using Unicode characters)
        this.symbols = [
            '🀇', '🀈', '🀉', '🀊', '🀋', '🀌', '🀍', '🀎', '🀏', // Characters
            '🀙', '🀚', '🀛', '🀜', '🀝', '🀞', '🀟', '🀠', '🀡', // Bamboos
            '🀐', '🀑', '🀒', '🀓', '🀔', '🀕', '🀖', '🀗', '🀘', // Dots
        ];
        console.log('MahjongGame constructor called');
        // Initialize managers
        console.log('Initializing LayoutManager...');
        this.layoutManager = new LayoutManager();
        console.log('Initializing StatsTracker...');
        this.stats = new StatsTracker();
        console.log('Initializing LayoutEditor...');
        this.layoutEditor = new LayoutEditor(this.layoutManager);
        // Setup callbacks
        this.layoutManager.onChange(() => {
            this.renderLayoutList();
            this.newGame();
        });
        this.layoutEditor.onSave(() => {
            this.newGame();
        });
        console.log('Calling init()...');
        this.init();
        console.log('Constructor complete');
    }
    /**
     * Initialize the game
     */
    init() {
        this.setupEventListeners();
        this.renderLayoutList();
        this.stats.updateDisplay();
        this.newGame();
    }
    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        const newGameBtn = getElement('new-game');
        const hintBtn = getElement('hint');
        const reshuffleBtn = getElement('reshuffle');
        const guaranteeToggle = getElement('guarantee-solvable');
        const resetStatsBtn = getElement('reset-stats-btn');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', () => this.newGame());
        }
        if (hintBtn) {
            hintBtn.addEventListener('click', () => this.showHint());
        }
        if (reshuffleBtn) {
            reshuffleBtn.addEventListener('click', () => this.reshuffle());
        }
        if (guaranteeToggle) {
            guaranteeToggle.addEventListener('change', (e) => {
                this.guaranteeSolvable = e.target.checked;
            });
        }
        if (resetStatsBtn) {
            resetStatsBtn.addEventListener('click', () => this.stats.reset());
        }
    }
    /**
     * Start a new game
     */
    newGame() {
        this.selectedTile = null;
        this.pairsFound = 0;
        this.reshufflesUsed = 0;
        this.board = [];
        this.createBoard();
        this.render();
        this.updateGameStats();
        this.clearMessage();
    }
    /**
     * Create a new board from the selected layout
     */
    createBoard() {
        const layout = this.layoutManager.getSelected();
        if (!layout)
            return;
        const positions = this.extractPositions(layout.pattern);
        const symbols = this.createSymbolPairs(positions.length);
        const startTime = performance.now();
        let attempts = 0;
        const maxAttempts = 1000;
        let isSolvable = false;
        this.stats.setStatus('Generating...');
        do {
            attempts++;
            const shuffledSymbols = shuffle(symbols);
            // Create tiles
            this.board = positions.map((pos, index) => ({
                ...pos,
                symbol: shuffledSymbols[index],
                id: index,
                matched: false
            }));
            // Check solvability based on mode
            isSolvable = this.guaranteeSolvable
                ? BoardSolver.isSolvable(this.board)
                : BoardSolver.hasValidMoves(this.board);
            if (attempts >= maxAttempts) {
                console.warn(`Reached max attempts (${maxAttempts}), using current board`);
                break;
            }
        } while (!isSolvable);
        const timeMs = Math.round(performance.now() - startTime);
        this.stats.record(attempts, timeMs);
        this.tilesRemaining = this.board.length;
        this.stats.setStatus('Ready');
    }
    /**
     * Extract tile positions from a layout pattern
     */
    extractPositions(pattern) {
        const positions = [];
        for (let row = 0; row < pattern.length; row++) {
            for (let col = 0; col < pattern[row].length; col++) {
                if (pattern[row][col] === 1) {
                    positions.push({ row, col, layer: 0 });
                }
            }
        }
        return positions;
    }
    /**
     * Create pairs of symbols for the board
     */
    createSymbolPairs(tileCount) {
        const pairCount = Math.floor(tileCount / 2);
        const symbols = [];
        for (let i = 0; i < pairCount; i++) {
            const symbol = this.symbols[i % this.symbols.length];
            symbols.push(symbol, symbol);
        }
        return symbols;
    }
    /**
     * Render the game board
     */
    render() {
        const gameBoard = getElement('game-board');
        if (!gameBoard)
            return;
        gameBoard.innerHTML = '';
        this.board.forEach(tile => {
            if (tile.matched)
                return;
            const tileElement = this.createTileElement(tile);
            gameBoard.appendChild(tileElement);
        });
    }
    /**
     * Create a tile DOM element
     */
    createTileElement(tile) {
        const tileElement = document.createElement('div');
        tileElement.className = 'tile';
        tileElement.dataset.id = tile.id.toString();
        tileElement.textContent = tile.symbol;
        // Position tile
        const x = tile.col * 45 + tile.layer * 4;
        const y = tile.row * 55 - tile.layer * 4;
        tileElement.style.left = x + 'px';
        tileElement.style.top = y + 'px';
        tileElement.style.zIndex = tile.layer.toString();
        // Check if tile is free
        if (!BoardSolver.isTileFree(tile, this.board)) {
            tileElement.classList.add('blocked');
        }
        else {
            tileElement.addEventListener('click', () => this.handleTileClick(tile));
        }
        return tileElement;
    }
    /**
     * Handle tile click
     */
    handleTileClick(tile) {
        if (!BoardSolver.isTileFree(tile, this.board))
            return;
        if (!this.selectedTile) {
            // Select first tile
            this.selectedTile = tile;
            this.highlightTile(tile.id, true);
        }
        else if (this.selectedTile.id === tile.id) {
            // Deselect the same tile
            this.highlightTile(tile.id, false);
            this.selectedTile = null;
        }
        else if (this.selectedTile.symbol === tile.symbol) {
            // Match found!
            this.removePair(this.selectedTile, tile);
            this.selectedTile = null;
        }
        else {
            // Different symbols - switch selection
            this.highlightTile(this.selectedTile.id, false);
            this.selectedTile = tile;
            this.highlightTile(tile.id, true);
        }
    }
    /**
     * Highlight or unhighlight a tile
     */
    highlightTile(tileId, highlight) {
        const tileElement = querySelector(`[data-id="${tileId}"]`);
        if (tileElement) {
            tileElement.classList.toggle('selected', highlight);
        }
    }
    /**
     * Remove a matched pair
     */
    removePair(tile1, tile2) {
        tile1.matched = true;
        tile2.matched = true;
        const el1 = querySelector(`[data-id="${tile1.id}"]`);
        const el2 = querySelector(`[data-id="${tile2.id}"]`);
        if (el1)
            el1.classList.add('matched');
        if (el2)
            el2.classList.add('matched');
        this.pairsFound++;
        this.tilesRemaining -= 2;
        setTimeout(() => {
            this.render();
            this.updateGameStats();
            this.checkGameStatus();
        }, 500);
    }
    /**
     * Update game statistics display
     */
    updateGameStats() {
        const tilesRemainingEl = getElement('tiles-remaining');
        const pairsFoundEl = getElement('pairs-found');
        const availableMatchesEl = getElement('available-matches');
        const reshufflesUsedEl = getElement('reshuffles-used');
        const reshuffleBtn = getElement('reshuffle');
        if (tilesRemainingEl) {
            tilesRemainingEl.textContent = this.tilesRemaining.toString();
        }
        if (pairsFoundEl) {
            pairsFoundEl.textContent = this.pairsFound.toString();
        }
        const availableMatches = BoardSolver.countAvailableMatches(this.board);
        if (availableMatchesEl) {
            availableMatchesEl.textContent = availableMatches.toString();
        }
        if (reshufflesUsedEl) {
            reshufflesUsedEl.textContent = this.reshufflesUsed.toString();
        }
        // Enable reshuffle button only when no matches available and tiles remain
        if (reshuffleBtn) {
            reshuffleBtn.disabled = availableMatches > 0 || this.tilesRemaining === 0;
        }
    }
    /**
     * Check if the game is won or lost
     */
    checkGameStatus() {
        if (this.tilesRemaining === 0) {
            this.showMessage('🎉 You Won! 🎉', 'win');
        }
        else if (!BoardSolver.hasValidMoves(this.board)) {
            this.showMessage('No more moves! Game Over.', 'lose');
        }
    }
    /**
     * Show a hint
     */
    showHint() {
        const hint = BoardSolver.findHint(this.board);
        if (hint) {
            const [tile1, tile2] = hint;
            const el1 = querySelector(`[data-id="${tile1.id}"]`);
            const el2 = querySelector(`[data-id="${tile2.id}"]`);
            if (el1 && el2) {
                el1.style.background = '#90EE90';
                el2.style.background = '#90EE90';
                setTimeout(() => {
                    el1.style.background = '';
                    el2.style.background = '';
                }, 1000);
            }
        }
        else {
            this.showMessage('No hints available!', 'lose');
        }
    }
    /**
     * Reshuffle the board
     */
    reshuffle() {
        const unmatchedTiles = this.board.filter(t => !t.matched);
        if (unmatchedTiles.length === 0)
            return;
        const symbols = unmatchedTiles.map(t => t.symbol);
        let hasMatch = false;
        do {
            const shuffledSymbols = shuffle(symbols);
            unmatchedTiles.forEach((tile, index) => {
                tile.symbol = shuffledSymbols[index];
            });
            hasMatch = BoardSolver.hasValidMoves(this.board);
        } while (!hasMatch);
        this.reshufflesUsed++;
        this.selectedTile = null;
        this.render();
        this.updateGameStats();
        this.clearMessage();
    }
    /**
     * Show a message to the user
     */
    showMessage(text, type = '') {
        const messageEl = getElement('message');
        if (messageEl) {
            messageEl.textContent = text;
            messageEl.className = type;
        }
    }
    /**
     * Clear the message
     */
    clearMessage() {
        const messageEl = getElement('message');
        if (messageEl) {
            messageEl.textContent = '';
            messageEl.className = '';
        }
    }
    /**
     * Render the layout list
     */
    renderLayoutList() {
        const layoutList = getElement('layout-list');
        if (!layoutList)
            return;
        layoutList.innerHTML = '';
        this.layoutManager.getAll().forEach(layout => {
            const li = this.createLayoutListItem(layout);
            layoutList.appendChild(li);
        });
    }
    /**
     * Create a layout list item
     */
    createLayoutListItem(layout) {
        const li = document.createElement('li');
        li.className = 'layout-item';
        if (layout.name === this.layoutManager.getSelectedName()) {
            li.classList.add('selected');
        }
        const nameSpan = document.createElement('span');
        nameSpan.className = 'layout-name';
        nameSpan.textContent = layout.name;
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-layout-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.disabled = layout.isDefault;
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm(`Delete layout "${layout.name}"?`)) {
                this.layoutManager.delete(layout.name);
            }
        });
        li.addEventListener('click', () => {
            this.layoutManager.select(layout.name);
        });
        li.appendChild(nameSpan);
        li.appendChild(deleteBtn);
        return li;
    }
}
// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing game...');
    try {
        const game = new MahjongGame();
        console.log('Game initialized successfully!', game);
    }
    catch (error) {
        console.error('Failed to initialize game:', error);
    }
});
