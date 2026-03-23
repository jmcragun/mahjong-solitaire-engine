// Mahjong Solitaire Game
class MahjongGame {
    constructor() {
        this.board = [];
        this.selectedTile = null;
        this.pairsFound = 0;
        this.tilesRemaining = 0;
        
        // Mahjong tile symbols (using Unicode characters)
        this.symbols = [
            '🀇', '🀈', '🀉', '🀊', '🀋', '🀌', '🀍', '🀎', '🀏', // Characters
            '🀙', '🀚', '🀛', '🀜', '🀝', '🀞', '🀟', '🀠', '🀡', // Bamboos
            '🀐', '🀑', '🀒', '🀓', '🀔', '🀕', '🀖', '🀗', '🀘', // Dots
        ];
        
        this.init();
    }
    
    init() {
        document.getElementById('new-game').addEventListener('click', () => this.newGame());
        document.getElementById('hint').addEventListener('click', () => this.showHint());
        this.newGame();
    }
    
    newGame() {
        this.selectedTile = null;
        this.pairsFound = 0;
        this.board = [];
        this.createLayout();
        this.render();
        this.updateStats();
        this.clearMessage();
    }
    
    createLayout() {
        // Simple pyramid layout (layer 0 only for now)
        // 8 rows x 14 columns = 112 tiles (56 pairs)
        const layout = [];
        
        // Create a simple turtle/pyramid pattern
        const pattern = [
            [0,0,1,1,1,1,1,1,1,1,1,1,0,0], // Row 0
            [0,1,1,1,1,1,1,1,1,1,1,1,1,0], // Row 1
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1], // Row 2
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1], // Row 3
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1], // Row 4
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1], // Row 5
            [0,1,1,1,1,1,1,1,1,1,1,1,1,0], // Row 6
            [0,0,1,1,1,1,1,1,1,1,1,1,0,0], // Row 7
        ];
        
        // Create tiles based on pattern
        for (let row = 0; row < pattern.length; row++) {
            for (let col = 0; col < pattern[row].length; col++) {
                if (pattern[row][col] === 1) {
                    layout.push({ row, col, layer: 0 });
                }
            }
        }
        
        // Ensure even number of tiles
        const tileCount = layout.length;
        const pairCount = Math.floor(tileCount / 2);
        
        // Assign symbols to create pairs
        const symbols = [];
        for (let i = 0; i < pairCount; i++) {
            const symbol = this.symbols[i % this.symbols.length];
            symbols.push(symbol, symbol);
        }
        
        // Shuffle symbols
        for (let i = symbols.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [symbols[i], symbols[j]] = [symbols[j], symbols[i]];
        }
        
        // Create tiles
        this.board = layout.map((pos, index) => ({
            ...pos,
            symbol: symbols[index],
            id: index,
            matched: false
        }));
        
        this.tilesRemaining = this.board.length;
    }
    
    render() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        
        this.board.forEach(tile => {
            if (tile.matched) return;
            
            const tileElement = document.createElement('div');
            tileElement.className = 'tile';
            tileElement.dataset.id = tile.id;
            tileElement.textContent = tile.symbol;
            
            // Position tile
            const x = tile.col * 45 + tile.layer * 4;
            const y = tile.row * 55 - tile.layer * 4;
            tileElement.style.left = x + 'px';
            tileElement.style.top = y + 'px';
            tileElement.style.zIndex = tile.layer;
            
            // Check if tile is blocked
            if (!this.isTileFree(tile)) {
                tileElement.classList.add('blocked');
            } else {
                tileElement.addEventListener('click', () => this.handleTileClick(tile));
            }
            
            gameBoard.appendChild(tileElement);
        });
    }
    
    isTileFree(tile) {
        // A tile is free if it has no tiles on top and at least one side is free
        
        // Check if covered by another tile
        const hasTileOnTop = this.board.some(t => 
            !t.matched && 
            t.layer === tile.layer + 1 &&
            Math.abs(t.row - tile.row) <= 0 &&
            Math.abs(t.col - tile.col) <= 0
        );
        
        if (hasTileOnTop) return false;
        
        // Check if left side is free
        const leftBlocked = this.board.some(t =>
            !t.matched &&
            t.layer === tile.layer &&
            t.row === tile.row &&
            t.col === tile.col - 1
        );
        
        // Check if right side is free
        const rightBlocked = this.board.some(t =>
            !t.matched &&
            t.layer === tile.layer &&
            t.row === tile.row &&
            t.col === tile.col + 1
        );
        
        return !leftBlocked || !rightBlocked;
    }
    
    handleTileClick(tile) {
        if (!this.isTileFree(tile)) return;
        
        if (!this.selectedTile) {
            // Select first tile
            this.selectedTile = tile;
            this.highlightTile(tile.id, true);
        } else if (this.selectedTile.id === tile.id) {
            // Deselect the same tile
            this.highlightTile(tile.id, false);
            this.selectedTile = null;
        } else if (this.selectedTile.symbol === tile.symbol) {
            // Match found!
            this.removePair(this.selectedTile, tile);
            this.selectedTile = null;
        } else {
            // Different symbols - switch selection
            this.highlightTile(this.selectedTile.id, false);
            this.selectedTile = tile;
            this.highlightTile(tile.id, true);
        }
    }
    
    highlightTile(tileId, highlight) {
        const tileElement = document.querySelector(`[data-id="${tileId}"]`);
        if (tileElement) {
            tileElement.classList.toggle('selected', highlight);
        }
    }
    
    removePair(tile1, tile2) {
        // Mark tiles as matched
        tile1.matched = true;
        tile2.matched = true;
        
        // Animate removal
        const el1 = document.querySelector(`[data-id="${tile1.id}"]`);
        const el2 = document.querySelector(`[data-id="${tile2.id}"]`);
        
        if (el1) el1.classList.add('matched');
        if (el2) el2.classList.add('matched');
        
        this.pairsFound++;
        this.tilesRemaining -= 2;
        
        setTimeout(() => {
            this.render();
            this.updateStats();
            this.checkGameStatus();
        }, 500);
    }
    
    updateStats() {
        document.getElementById('tiles-remaining').textContent = this.tilesRemaining;
        document.getElementById('pairs-found').textContent = this.pairsFound;
    }
    
    checkGameStatus() {
        if (this.tilesRemaining === 0) {
            this.showMessage('🎉 You Won! 🎉', 'win');
        } else if (!this.hasValidMoves()) {
            this.showMessage('No more moves! Game Over.', 'lose');
        }
    }
    
    hasValidMoves() {
        const freeTiles = this.board.filter(t => !t.matched && this.isTileFree(t));
        
        for (let i = 0; i < freeTiles.length; i++) {
            for (let j = i + 1; j < freeTiles.length; j++) {
                if (freeTiles[i].symbol === freeTiles[j].symbol) {
                    return true;
                }
            }
        }
        return false;
    }
    
    showHint() {
        const freeTiles = this.board.filter(t => !t.matched && this.isTileFree(t));
        
        for (let i = 0; i < freeTiles.length; i++) {
            for (let j = i + 1; j < freeTiles.length; j++) {
                if (freeTiles[i].symbol === freeTiles[j].symbol) {
                    // Flash the matching pair
                    const el1 = document.querySelector(`[data-id="${freeTiles[i].id}"]`);
                    const el2 = document.querySelector(`[data-id="${freeTiles[j].id}"]`);
                    
                    if (el1 && el2) {
                        el1.style.background = '#90EE90';
                        el2.style.background = '#90EE90';
                        
                        setTimeout(() => {
                            el1.style.background = '';
                            el2.style.background = '';
                        }, 1000);
                    }
                    return;
                }
            }
        }
        
        this.showMessage('No hints available!', 'lose');
    }
    
    showMessage(text, type = '') {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = type;
    }
    
    clearMessage() {
        document.getElementById('message').textContent = '';
        document.getElementById('message').className = '';
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new MahjongGame();
});
