<script lang="ts">
	import { ANATOMY_LAYERS } from '#lib/data/anatomy.ts';

	let selectedId = $state(ANATOMY_LAYERS[0].id);
	const activeLayer = $derived(
		ANATOMY_LAYERS.find((l) => l.id === selectedId) ?? ANATOMY_LAYERS[0]
	);

	// Coordinates for the 6-node control loop SVG schematic (viewBox 0 0 520 340)
	const nodeCoords: Record<string, { x: number; y: number; short: string }> = {
		loop: { x: 260, y: 58, short: '01 · Loop' },
		aci: { x: 432, y: 124, short: '02 · ACI' },
		memory: { x: 432, y: 236, short: '03 · Memoria' },
		compaction: { x: 260, y: 292, short: '04 · Compact.' },
		planning: { x: 88, y: 236, short: '05 · Meta' },
		verification: { x: 88, y: 124, short: '06 · Gates' }
	};
</script>

<section class="anatomy-lab" aria-labelledby="anatomy-heading">
	<div class="section-header">
		<span class="eyebrow">Arquitectura interactiva</span>
		<h2 id="anatomy-heading">Las 6 capas que conforman un agente autónomo</h2>
		<p class="lead">
			Un modelo de lenguaje por sí solo no recuerda, no ejecuta ni se detiene con criterio. Selecciona
			cualquier capa del ciclo cerrado para inspeccionar cómo funciona, qué se rompe si falta y cómo la
			implementan <strong>Pi</strong> y <strong>Hermes</strong> en código real.
		</p>
	</div>

	<div class="anatomy-grid">
		<!-- Left column: Interactive SVG Control Schematic + Layer Selector List -->
		<div class="schematic-col">
			<div class="tray schematic-frame">
				<div class="schematic-caption">
					<span class="mono">ESQUEMA DE CICLO CERRADO</span>
					<span class="mono">Haz clic en cualquier nodo</span>
				</div>

				<svg
					viewBox="0 0 520 340"
					class="loop-svg"
					role="img"
					aria-label="Diagrama interactivo de las 6 capas de un agente autónomo"
				>
					<defs>
						<marker
							id="arrow-ink"
							viewBox="0 0 10 10"
							refX="8"
							refY="5"
							markerWidth="5.5"
							markerHeight="5.5"
							orient="auto-start-reverse"
						>
							<path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="hsl(220, 12%, 44%)" />
						</marker>
					</defs>

					<!-- Outer signal loop ring -->
					<ellipse
						cx="260"
						cy="175"
						rx="172"
						ry="116"
						fill="none"
						stroke="hsl(35, 14%, 74%)"
						stroke-width="1.5"
						stroke-dasharray="5 5"
					/>

					<!-- Directional flow arcs between nodes -->
					<path
						d="M 318 68 Q 382 78 408 102"
						fill="none"
						stroke="hsl(220, 12%, 44%)"
						stroke-width="1.4"
						marker-end="url(#arrow-ink)"
					/>
					<path
						d="M 432 150 L 432 206"
						fill="none"
						stroke="hsl(220, 12%, 44%)"
						stroke-width="1.4"
						marker-end="url(#arrow-ink)"
					/>
					<path
						d="M 402 256 Q 360 282 318 288"
						fill="none"
						stroke="hsl(220, 12%, 44%)"
						stroke-width="1.4"
						marker-end="url(#arrow-ink)"
					/>
					<path
						d="M 202 288 Q 158 282 118 256"
						fill="none"
						stroke="hsl(220, 12%, 44%)"
						stroke-width="1.4"
						marker-end="url(#arrow-ink)"
					/>
					<path
						d="M 88 210 L 88 154"
						fill="none"
						stroke="hsl(220, 12%, 44%)"
						stroke-width="1.4"
						marker-end="url(#arrow-ink)"
					/>
					<path
						d="M 114 102 Q 144 78 202 68"
						fill="none"
						stroke="hsl(220, 12%, 44%)"
						stroke-width="1.4"
						marker-end="url(#arrow-ink)"
					/>

					<!-- Center core: LLM + Harness Core -->
					<rect
						x="185"
						y="138"
						width="150"
						height="74"
						rx="10"
						fill="hsl(40, 32%, 99%)"
						stroke="hsl(34, 14%, 72%)"
						stroke-width="1.4"
					/>
					<text
						x="260"
						y="167"
						text-anchor="middle"
						font-family="Newsreader, Georgia, serif"
						font-size="16"
						font-weight="600"
						fill="hsl(220, 18%, 12%)"
					>
						LLM + Harness
					</text>
					<text
						x="260"
						y="188"
						text-anchor="middle"
						font-family="JetBrains Mono, monospace"
						font-size="10.5"
						fill="hsl(220, 9%, 47%)"
					>
						Estado · Señal · Control
					</text>

					<!-- Radial spokes from center to active node -->
					{#if nodeCoords[activeLayer.id]}
						<line
							x1="260"
							y1="175"
							x2={nodeCoords[activeLayer.id].x}
							y2={nodeCoords[activeLayer.id].y}
							stroke="hsl(14, 72%, 44%)"
							stroke-width="1.6"
							stroke-dasharray="3 3"
							opacity="0.7"
						/>
					{/if}

					<!-- Interactive layer nodes -->
					{#each ANATOMY_LAYERS as layer (layer.id)}
						<g
							class={['svg-node', { selected: layer.id === activeLayer.id }]}
							role="button"
							tabindex="0"
							aria-label={`Inspeccionar ${layer.title}`}
							onclick={() => (selectedId = layer.id)}
							onkeydown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault();
									selectedId = layer.id;
								}
							}}
						>
							<rect
								x={nodeCoords[layer.id].x - 58}
								y={nodeCoords[layer.id].y - 22}
								width="116"
								height="44"
								rx="8"
								fill={layer.id === activeLayer.id ? 'hsl(14, 72%, 44%)' : 'hsl(40, 32%, 99%)'}
								stroke={layer.id === activeLayer.id ? 'hsl(14, 75%, 35%)' : 'hsl(34, 14%, 72%)'}
								stroke-width={layer.id === activeLayer.id ? '2' : '1.3'}
							/>
							<text
								x={nodeCoords[layer.id].x}
								y={nodeCoords[layer.id].y + 4}
								text-anchor="middle"
								font-family="JetBrains Mono, monospace"
								font-size="11.5"
								font-weight={layer.id === activeLayer.id ? '600' : '500'}
								fill={layer.id === activeLayer.id ? 'hsl(40, 35%, 98%)' : 'hsl(220, 18%, 12%)'}
							>
								{nodeCoords[layer.id].short}
							</text>
						</g>
					{/each}
				</svg>
			</div>

			<!-- Quick accessible selector buttons -->
			<div class="layer-list" role="tablist" aria-label="Capas de la arquitectura">
				{#each ANATOMY_LAYERS as layer (layer.id)}
					<button
						type="button"
						role="tab"
						id={`anatomy-tab-${layer.id}`}
						aria-selected={layer.id === activeLayer.id}
						class={['layer-tab', { active: layer.id === activeLayer.id }]}
						onclick={() => (selectedId = layer.id)}
					>
						<span class="layer-num mono">{layer.number}</span>
						<span class="layer-name">{layer.shortTitle}</span>
						<span class="layer-signal">{layer.keySignal}</span>
					</button>
				{/each}
			</div>
		</div>

		<!-- Right column: Deep Layer Inspector -->
		<article class="panel inspector" id="anatomy-inspector" aria-live="polite">
			<div class="inspector-head">
				<span class="tag tag-terracotta">Capa {activeLayer.number} / 06</span>
				<span class="tag tag-teal">{activeLayer.keySignal}</span>
			</div>

			<h3>{activeLayer.title}</h3>
			<p class="inspector-sub">{activeLayer.subtitle}</p>

			<div class="inspector-body">
				<p>{activeLayer.summary}</p>
				<p>{activeLayer.mechanism}</p>
			</div>

			<div class="callout callout-warn failure-box">
				<div class="callout-title">Qué se rompe si falta esta capa</div>
				<p>{activeLayer.withoutIt}</p>
			</div>

			<div class="oss-mapping">
				<div class="oss-box">
					<div class="oss-head">
						<strong>Cómo lo implementa Pi</strong>
						<code class="path-code">{activeLayer.piImpl.module}</code>
					</div>
					<p>{activeLayer.piImpl.detail}</p>
				</div>

				<div class="oss-box">
					<div class="oss-head">
						<strong>Cómo lo implementa Hermes</strong>
						<code class="path-code">{activeLayer.hermesImpl.module}</code>
					</div>
					<p>{activeLayer.hermesImpl.detail}</p>
				</div>
			</div>

			<div class="inspector-foot">
				<span class="mono ref-label">Fundamento empírico:</span>
				<a href={`/papers#${activeLayer.paperRef.id}`} class="ref-link">
					{activeLayer.paperRef.citation} →
				</a>
			</div>
		</article>
	</div>
</section>

<style>
	.section-header {
		margin-bottom: 2rem;
	}

	.section-header h2 {
		margin-bottom: 0.7rem;
	}

	.anatomy-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.02fr) minmax(0, 1.15fr);
		gap: 1.75rem;
		align-items: start;
	}

	.schematic-col {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.schematic-frame {
		padding: 1rem 1rem 0.75rem;
	}

	.schematic-caption {
		display: flex;
		justify-content: space-between;
		font-size: 0.72rem;
		color: var(--ink-muted);
		margin-bottom: 0.45rem;
		padding: 0 0.25rem;
	}

	.loop-svg {
		width: 100%;
		height: auto;
		display: block;
	}

	.svg-node {
		cursor: pointer;
		outline: none;
	}

	.svg-node rect {
		transition:
			fill var(--dur-fast) var(--ease-out),
			stroke var(--dur-fast) var(--ease-out);
	}

	.svg-node:hover:not(.selected) rect {
		fill: var(--paper-subtle);
		stroke: var(--ink-muted);
	}

	.layer-list {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
	}

	.layer-tab {
		text-align: left;
		display: flex;
		flex-direction: column;
		gap: 0.16rem;
		padding: 0.68rem 0.8rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule);
		background: var(--surface);
		cursor: pointer;
		transition:
			border-color var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out);
	}

	.layer-tab:hover {
		background: var(--paper-subtle);
		border-color: var(--rule-strong);
	}

	.layer-tab.active {
		background: var(--surface);
		border-color: var(--terracotta);
		box-shadow: inset 3px 0 0 var(--terracotta);
	}

	.layer-num {
		font-size: 0.7rem;
		color: var(--ink-faint);
	}

	.layer-tab.active .layer-num {
		color: var(--terracotta);
	}

	.layer-name {
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--ink);
	}

	.layer-signal {
		font-size: 0.74rem;
		color: var(--ink-muted);
		line-height: 1.3;
	}

	.inspector {
		padding: 1.65rem 1.75rem;
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}

	.inspector-head {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.inspector h3 {
		margin-top: -0.25rem;
	}

	.inspector-sub {
		font-size: var(--text-md);
		color: var(--ink);
		font-weight: 500;
		margin: -0.45rem 0 0;
	}

	.inspector-body p {
		font-size: var(--text-sm);
		line-height: 1.7;
	}

	.failure-box p {
		font-size: var(--text-sm);
		margin: 0;
	}

	.oss-mapping {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		padding-top: 0.4rem;
		border-top: 1px solid var(--rule-subtle);
	}

	.oss-box {
		padding: 0.9rem 1rem;
		border-radius: var(--radius-sm);
		background: var(--paper);
		border: 1px solid var(--rule-subtle);
	}

	.oss-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.45rem;
		margin-bottom: 0.4rem;
		font-size: var(--text-sm);
	}

	.path-code {
		font-size: 0.72rem;
		word-break: break-all;
	}

	.oss-box p {
		font-size: var(--text-sm);
		margin: 0;
	}

	.inspector-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding-top: 0.9rem;
		border-top: 1px solid var(--rule);
		font-size: var(--text-sm);
	}

	.ref-label {
		font-size: var(--text-xs);
		color: var(--ink-muted);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.ref-link {
		font-weight: 600;
		text-decoration: none;
	}

	.ref-link:hover {
		text-decoration: underline;
	}

	@media (max-width: 960px) {
		.anatomy-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 560px) {
		.layer-list {
			grid-template-columns: 1fr;
		}
		.inspector {
			padding: 1.25rem;
		}
	}
</style>
