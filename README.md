# Mahjong Solitaire

A web-based Mahjong Solitaire game built with TypeScript.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Build the TypeScript code:
```bash
npm run build
```

3. Start the development server:
```bash
npm start
```

4. Open your browser to **http://localhost:8000** to play!

## Development

- **Build once:** `npm run build`
- **Auto-compile on save:** `npm run watch` (run in separate terminal)
- **Start server:** `npm start` or `npm run serve`

**Note:** The game uses ES6 modules which require an HTTP server. You cannot open `index.html` directly from the file system due to CORS restrictions.

## Project Structure

### Source Files (TypeScript)
- `src/game.ts` - Main game coordinator class
- `src/types.ts` - Type definitions and interfaces
- `src/solver.ts` - Board solving algorithms (backtracking)
- `src/statsTracker.ts` - Generation statistics tracking
- `src/layoutManager.ts` - Layout CRUD operations
- `src/layoutEditor.ts` - Layout editor UI logic
- `src/utils.ts` - Reusable utility functions

### Compiled Output
- `dist/*.js` - Compiled JavaScript modules

### Other Files
- `index.html` - Game interface
- `styles.css` - Game styling
- `tsconfig.json` - TypeScript configuration
