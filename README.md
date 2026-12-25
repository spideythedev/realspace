# REALSPACE

REALSPACE is a browser-based environment for exploring and experimenting with real-time 3D scenes.

The first build is a small procedural town. It is intended to become the starting point for a wider real-world simulation project, rather than a collection of disconnected demos.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local address printed by Vite.

To create a production build:

```sh
npm run build
npm run preview
```

## Controls

- W, A, S, D: move
- Mouse: look around after entering the scene
- Shift: move faster
- Escape: release the pointer
- On touch devices, use the on-screen movement controls

## Current scope

The initial scene is generated in code. It includes a road, sidewalks, buildings, street furniture, trees, fog, a sky, and directional lighting. No external model or texture downloads are required.

This is an early foundation. Geometry and materials are deliberately kept separate so the environment can later move to authored assets, streamed areas, and more detailed simulation systems.

## Development

The project uses JavaScript, Vite, and Three.js r188 (`three@0.188.0`). The renderer currently uses WebGL 2 through `WebGLRenderer`. Keep changes focused and test the production build before opening a pull request.

## License

MIT. See [LICENSE](LICENSE).
