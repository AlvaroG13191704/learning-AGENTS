# Agentes Autónomos — Laboratorio Interactivo (Svelte 5 + SvelteKit)

Monografía técnica y laboratorio interactivo construido en **Svelte 5**, **SvelteKit** y **CSS puro** para comprender cómo funcionan los agentes autónomos modernos, cómo se construyen desde cero y qué mecanismos permiten sostener tareas complejas durante horas sin perder el hilo ni desviarse de la meta (*goal drift*).

## Secciones incluidas

1. **`/` — Anatomía de 6 Capas**: Diagrama interactivo del ciclo cerrado (*Agent Loop*, *ACI & Tools*, *Memoria Jerárquica*, *Compactación*, *Anclaje de Meta* y *Stop Gates*) con mapeo directo a módulos reales de **Pi** y **Hermes**.
2. **`/simulador` — Simulador Multi-Hora y Disector de Compactación**:
   - Simulador paso a paso de ejecuciones de 5–6+ horas donde puedes alternar estrategias de compactación, `feature_list.json`, *Stop Gates* y presión de *goal drift*.
   - Disector de ventana de contexto comparando truncado FIFO ingenuo, compresión atómica estilo **Hermes** (`trajectory_compressor.py`) y poda de ramas JSONL estilo **Pi** (`branch-summarization.ts`).
3. **`/agentes` — Análisis de Agentes Open Source**: Disección comparativa basada en repositorios reales: `earendil-works/pi`, `NousResearch/hermes-agent`, `OpenHands/OpenHands` y `SWE-agent/SWE-agent`.
4. **`/construir` — Cómo Construir un Agente (Nivel 01 → 05)**: Evolución progresiva de código TypeScript desde un bucle ReAct de 20 líneas hasta un harness durable con verificación obligatoria y supervisión.
5. **`/papers` — Biblioteca Científica (2022–2026)**: 14 publicaciones verificadas (de *ReAct*, *Reflexion*, *Voyager*, *MemGPT*, *CodeAct* y *SWE-agent* hasta *Evaluating Goal Drift*, *Effective Harnesses for Long-Running Agents*, *Inherited Goal Drift*, *HORIZON*, *OneDayAgent* y *Steering Agents*).

## Desarrollo local

```bash
npm install
npm run dev
```

Validación de tipos y build estático:

```bash
npm run check
npm run build
```
