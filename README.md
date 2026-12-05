# eternally ily

An explorable midnight world for Zasha, created by Syauqi.

## Phase 1 foundation

The current build includes:

- Vite + vanilla ES module application shell.
- Central observatory with five destination markers.
- Hash-based routing and a responsive non-WebGL fallback.
- Small persisted state store for visited rooms and preferences.
- Reduced-motion preference and keyboard-visible focus states.
- Placeholder room environments for the next implementation phases.

Personal media stays separate from UI code. The existing local voice-note asset is retained under `public/assets/audio/voice-notes/` and is not loaded automatically.

## Local development

Node.js 20+ is recommended.

```bash
npm install
npm run dev
```

Production checks:

```bash
npm run build
npm run preview
```

## Next phase

Phase 2 will turn the observatory markers into richer destination objects and add the visual environment/fallback composition. Content should be supplied before memories, voice recordings, or the final letter are populated.
