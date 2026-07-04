# WaveRunner 2.0

Next.js rebuild of WaveRunner with mixable animated wave planes and 3D primitives.

## Features

- **Multiple shapes**: wave plane, sphere, cube, torus, cone, octahedron
- **Wave mixing**: per-shape wave influence slider
- **Shared wave engine**: same layered sine + simplex noise from v1
- **Color themes**: ocean, thermal, neon, monochrome, sunset, forest, glacier
- **Scene editor**: add/remove shapes, toggle visibility, adjust scale
- **Export PNG** with orbit camera controls

## Run locally

```bash
cd v2
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy

Deploy the `v2` directory to Vercel as a standard Next.js app.

## v1

The original vanilla WebGL version remains at the repo root (`index.html` + `waves.js`).
