<script lang="ts">
	import { evaluateCompaction, type DissectorStrategy } from '#lib/data/simulator.ts';

	let strategy = $state<DissectorStrategy>('hermes-middle');
	let budgetK = $state<number>(58);

	const result = $derived(evaluateCompaction(strategy, budgetK));

	const strategies: { id: DissectorStrategy; label: string; sub: string }[] = [
		{
			id: 'naive-fifo',
			label: 'Truncado FIFO ingenuo',
			sub: 'Recorta el inicio al llenar el límite'
		},
		{
			id: 'hermes-middle',
			label: 'Head + Tail + Medio (Hermes)',
			sub: 'Protege extremos y pares tool_call'
		},
		{
			id: 'pi-branch-tree',
			label: 'Árbol JSONL + Poda (Pi)',
			sub: 'Poda ramas fallidas antes de resumir'
		}
	];

	function stateLabel(state: string): string {
		switch (state) {
			case 'kept':
				return 'Conservado';
			case 'dropped':
				return 'Expulsado';
			case 'summarized':
				return 'Sintetizado';
			case 'pruned_branch':
				return 'Rama podada';
			case 'broken_pair':
				return 'PAR ROTO';
			default:
				return state;
		}
	}
</script>

<section class="dissector-wrap" aria-labelledby="dissector-title">
	<div class="dissector-head">
		<span class="eyebrow">Laboratorio de Memoria Virtual</span>
		<h2 id="dissector-title">Anatomía de la Compactación de Contexto</h2>
		<p class="lead">
			Una trayectoria real de 16 bloques (<strong>{result.originalTokens}k tokens</strong>) incluye la
			meta inicial, pares atómicos <code>&lt;tool_call&gt;/&lt;tool_response&gt;</code> y una rama de
			depuración fallida de 26k tokens. Reduce el presupuesto de tokens y compara qué conserva cada
			arquitectura.
		</p>
	</div>

	<div class="panel dissector-controls">
		<div class="strategy-tabs" role="tablist" aria-label="Estrategia de compactación">
			{#each strategies as st (st.id)}
				<button
					type="button"
					role="tab"
					id={`compaction-tab-${st.id}`}
					aria-selected={strategy === st.id}
					class={['strat-btn', { active: strategy === st.id }]}
					onclick={() => (strategy = st.id)}
				>
					<strong>{st.label}</strong>
					<span>{st.sub}</span>
				</button>
			{/each}
		</div>

		<div class="slider-row">
			<label for="budget-slider" class="slider-label">
				<span>Presupuesto de ventana objetivo</span>
				<strong class="mono">{budgetK}k tokens</strong>
			</label>
			<input
				id="budget-slider"
				type="range"
				min="42"
				max="104"
				step="2"
				bind:value={budgetK}
			/>
			<div class="slider-ticks mono">
				<span>42k (presión extrema)</span>
				<span>72k (umbral medio)</span>
				<span>104k (sin compresión)</span>
			</div>
		</div>
	</div>

	<!-- Quantitative Metrics Row -->
	<div class="dissector-metrics">
		<div class="panel dm-card">
			<span class="dm-label">Tokens finales enviados</span>
			<strong class="dm-val num">{result.usedTokens}k / {budgetK}k</strong>
			<small class="dm-sub">
				Ahorro: {Math.max(0, result.originalTokens - result.usedTokens)}k tokens
			</small>
		</div>
		<div class="panel dm-card">
			<span class="dm-label">Integridad tool_call / result</span>
			<strong
				class={['dm-val num', { bad: result.brokenPairs > 0, good: result.brokenPairs === 0 }]}
			>
				{result.brokenPairs === 0 ? 'Intacta (0 rotos)' : `${result.brokenPairs} par(es) roto(s)`}
			</strong>
			<small class="dm-sub">Un par partido causa error HTTP 400 o alucinación</small>
		</div>
		<div class="panel dm-card">
			<span class="dm-label">Retención de Meta Original</span>
			<strong class={['dm-val', { bad: !result.goalRetained, good: result.goalRetained }]}>
				{result.goalRetained ? 'Preservada' : 'PERDIDA'}
			</strong>
			<small class="dm-sub">System prompt + feature_list en cabeza</small>
		</div>
		<div class="panel dm-card">
			<span class="dm-label">Acierto estimado Prompt Cache</span>
			<strong
				class={['dm-val num', { good: result.cacheHitRate >= 75, bad: result.cacheHitRate < 30 }]}
			>
				{result.cacheHitRate}%
			</strong>
			<small class="dm-sub">Prefijo estable reduce latencia y costo</small>
		</div>
	</div>

	<!-- Visual Block Grid -->
	<div class="tray blocks-canvas">
		<div class="canvas-legend">
			<span><i class="swatch sw-kept"></i> Conservado intacto</span>
			<span><i class="swatch sw-sum"></i> Comprimido en resumen ({result.summaryCardTokens}k)</span>
			<span><i class="swatch sw-pruned"></i> Rama fallida podada</span>
			<span><i class="swatch sw-drop"></i> Expulsado (olvidado)</span>
			<span><i class="swatch sw-broken"></i> Par tool_call roto</span>
		</div>

		<div class="blocks-grid">
			{#each result.blocks as blk (blk.id)}
				<div class={`turn-block st-${blk.state}`}>
					<div class="blk-top">
						<span class="mono blk-turn">T{blk.turn}</span>
						<span class="mono blk-tok">{blk.tokens}k</span>
					</div>
					<div class="blk-label">{blk.label}</div>
					<div class="blk-foot">
						{#if blk.pairId}
							<span class="mono pair-tag">par:{blk.pairId}</span>
						{:else if blk.isDeadEndBranch}
							<span class="mono pair-tag">callejón sin salida</span>
						{:else if blk.isGoalCritical}
							<span class="mono pair-tag">ancla crítica</span>
						{:else}
							<span class="mono pair-tag">{blk.role}</span>
						{/if}
						<span class="mono st-pill">{stateLabel(blk.state)}</span>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<div class={['callout', { 'callout-warn': result.brokenPairs > 0 || !result.goalRetained }]}>
		<div class="callout-title">Diagnóstico de la estrategia seleccionada</div>
		<p>{result.diagnosis}</p>
	</div>
</section>

<style>
	.dissector-wrap {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.dissector-head h2 {
		margin-bottom: 0.65rem;
	}

	.dissector-controls {
		padding: 1.2rem 1.35rem;
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.strategy-tabs {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.65rem;
	}

	.strat-btn {
		text-align: left;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		padding: 0.8rem 0.95rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule);
		background: var(--paper);
		cursor: pointer;
		transition:
			border-color var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out);
	}

	.strat-btn:hover {
		border-color: var(--rule-strong);
	}

	.strat-btn.active {
		background: var(--surface);
		border-color: var(--terracotta);
		box-shadow: inset 0 -3px 0 var(--terracotta);
	}

	.strat-btn strong {
		font-size: var(--text-sm);
		color: var(--ink);
	}

	.strat-btn span {
		font-size: 0.76rem;
		color: var(--ink-muted);
	}

	.slider-row {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.slider-label {
		display: flex;
		justify-content: space-between;
		font-size: var(--text-sm);
		color: var(--ink);
	}

	input[type='range'] {
		width: 100%;
		accent-color: var(--terracotta);
		cursor: pointer;
	}

	.slider-ticks {
		display: flex;
		justify-content: space-between;
		font-size: 0.7rem;
		color: var(--ink-muted);
	}

	.dissector-metrics {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.75rem;
	}

	.dm-card {
		padding: 0.9rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.dm-label {
		font-size: 0.74rem;
		color: var(--ink-muted);
	}

	.dm-val {
		font-size: 1.15rem;
		color: var(--ink);
	}

	.dm-val.good {
		color: var(--teal);
	}

	.dm-val.bad {
		color: var(--crimson);
	}

	.dm-sub {
		font-size: 0.72rem;
		color: var(--ink-muted);
		line-height: 1.3;
	}

	.blocks-canvas {
		padding: 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}

	.canvas-legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.95rem;
		font-size: 0.74rem;
		color: var(--ink-secondary);
	}

	.canvas-legend span {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}

	.swatch {
		width: 11px;
		height: 11px;
		border-radius: 3px;
		display: inline-block;
		border: 1px solid hsla(220, 18%, 12%, 0.18);
	}

	.sw-kept {
		background: var(--surface);
		border-color: var(--teal);
	}
	.sw-sum {
		background: var(--ochre-soft);
		border-color: var(--ochre);
	}
	.sw-pruned {
		background: var(--teal-soft);
		border-color: var(--teal);
	}
	.sw-drop {
		background: var(--tray-deep);
	}
	.sw-broken {
		background: var(--crimson-soft);
		border-color: var(--crimson);
	}

	.blocks-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.6rem;
	}

	.turn-block {
		padding: 0.7rem 0.78rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule);
		background: var(--surface);
		display: flex;
		flex-direction: column;
		gap: 0.38rem;
		transition:
			opacity var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out);
	}

	.turn-block.st-kept {
		border-top: 3px solid var(--teal);
	}

	.turn-block.st-summarized {
		background: var(--ochre-soft);
		border-color: hsla(35, 78%, 40%, 0.35);
		border-top: 3px solid var(--ochre);
	}

	.turn-block.st-pruned_branch {
		background: var(--teal-soft);
		border-style: dashed;
		border-color: var(--teal);
		opacity: 0.85;
	}

	.turn-block.st-dropped {
		background: var(--tray-deep);
		opacity: 0.5;
		text-decoration: line-through;
	}

	.turn-block.st-broken_pair {
		background: var(--crimson-soft);
		border: 1.5px solid var(--crimson);
	}

	.blk-top {
		display: flex;
		justify-content: space-between;
		font-size: 0.7rem;
		color: var(--ink-muted);
	}

	.blk-tok {
		font-weight: 600;
		color: var(--ink);
	}

	.blk-label {
		font-size: 0.79rem;
		font-weight: 600;
		color: var(--ink);
		line-height: 1.3;
	}

	.blk-foot {
		margin-top: auto;
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.66rem;
		padding-top: 0.25rem;
		border-top: 1px solid hsla(220, 18%, 12%, 0.08);
	}

	.pair-tag {
		color: var(--ink-muted);
	}

	.st-pill {
		font-weight: 600;
		color: var(--ink-secondary);
	}

	.st-broken_pair .st-pill {
		color: var(--crimson);
	}

	@media (max-width: 960px) {
		.strategy-tabs {
			grid-template-columns: 1fr;
		}
		.dissector-metrics {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.blocks-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 540px) {
		.dissector-metrics,
		.blocks-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
