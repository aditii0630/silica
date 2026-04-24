# Silica — Electronics Visualizer

> Explore electronics from electrons to code. An interactive sandbox for understanding how computation works at every layer.

## What's inside

Three connected visualizers, all showing the same computation (1+1) at different levels:

| Tab | What you see |
|---|---|
| **PIPELINE** | RISC-V `ADD x3, x1, x2` — fetch → decode → execute → writeback |
| **GATES** | Half Adder — the same addition in XOR + AND logic gates |
| **TRANSISTORS** | CMOS Inverter — how a logic gate is built from silicon |

## Project structure

```
src/
  app/
    layout.tsx        # Root layout + metadata
    page.tsx          # Homepage
    globals.css       # Design system (CSS vars, shared styles)
  components/
    Visualizer.tsx          # Main shell: tabs, controls, step state
    Visualizer.module.css
    visualizers/
      CodeLayer.tsx         # RISC-V pipeline renderer
      GateLayer.tsx         # Half-adder gate SVG renderer
      TransistorLayer.tsx   # CMOS transistor SVG renderer
  lib/
    steps.ts          # All step data and TypeScript types
```

## Run locally

```bash
npm install
npm run dev
# Open http://localhost:3000
```

## Deploy to Vercel

1. Push to GitHub
2. Go to vercel.com → New Project → import repo
3. Framework preset: **Next.js** (auto-detected)
4. Click Deploy — done. No env vars needed.

## Roadmap

- [ ] More RISC-V instructions (LW, SW, BEQ, JAL)
- [ ] Full adder (extend half adder with carry-in)
- [ ] Zoom metaphor — continuous scroll between layers
- [ ] Speed control + auto-play mode
- [ ] Mobile touch support
- [ ] Sound effects (retro beeps on signal propagation)
- [ ] More gate types (OR, NOT, NAND, NOR)
- [ ] Full ALU breakdown
