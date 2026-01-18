# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (default port 5173)
npm run build    # Type-check with TypeScript and build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build locally
```

## Architecture

This is a React + TypeScript music player with a vintage turntable visual interface, built with Vite.

### State Management

Uses **Zustand** for global state with two stores:
- `playerStore.ts` - Playback state (current track, isPlaying, volume, currentTime, repeatMode, shuffle)
- `playlistStore.ts` - Track list management (add/remove tracks, navigation, shuffle order)

### Audio System

Three hooks handle audio functionality:
- `useAudioPlayer.ts` - Main hook orchestrating playback, integrates Web Audio API with HTML5 Audio
- `useAudioContext.ts` - Creates AudioContext and AnalyserNode for visualization
- `useAudioAnalyser.ts` - Animation loop for frequency data extraction

**Important**: AudioContext requires user interaction to initialize due to browser autoplay policies.

### Component Structure

```
components/
├── Turntable/     # Visual turntable (VinylDisc spins, Tonearm animates with progress)
├── Controls/      # PlaybackControls, ProgressBar, VolumeControl
├── Playlist/      # Track list with drag-drop file upload and URL input
└── Visualizer/    # Canvas-based frequency bars visualization
```

### Key Patterns

- Type imports use `import type { }` syntax (required by tsconfig's verbatimModuleSyntax)
- Local audio files use blob URLs via `URL.createObjectURL()` - remember to revoke them
- Tonearm rotation is driven by `--arm-rotation` CSS custom property tied to playback progress
