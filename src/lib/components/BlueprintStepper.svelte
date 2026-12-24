<script lang="ts">
	import { BLUEPRINT_STAGES } from '#lib/data/blueprint.ts';

	let currentLevel = $state<number>(1);
	const stage = $derived(
		BLUEPRINT_STAGES.find((s) => s.level === currentLevel) ?? BLUEPRINT_STAGES[0]
	);

	const scoreMetrics = [
		{ key: 'horizon' as const, label: 'Horizonte temporal sostenido' },
		{ key: 'recovery' as const, label: 'Resiliencia / Crash recovery' },
		{ key: 'antiDrift' as const, label: 'Resistencia a Goal Drift' },
		{ key: 'verification' as const, label: 'Verificación empírica real' },
		{ key: 'costControl' as const, label: 'Control de tokens y caché' }
	];
</script>

<div class="blueprint-wrap">
	<!-- Level Stepper Bar -->
	<div class="stepper-bar" role="tablist" aria-label="Niveles de madurez de un agente autónomo">
		{#each BLUEPRINT_STAGES as st (st.level)}
			<button
				type="button"
				role="tab"
				id={`blueprint-level-${st.level}`}
				aria-selected={currentLevel === st.level}
				class={[
					'step-pill',
					{ active: currentLevel === st.level, completed: st.level < currentLevel }
				]}
				onclick={() => (currentLevel = st.level)}
			>
				<span class="mono step-num">0{st.level}</span>
				<span class="step-name">{st.codeName.replace(/^Nivel \d+ · /, '')}</span>
				<span class="mono step-cap">{st.durationCap}</span>
			</button>
		{/each}
	</div>

	<!-- Stage Workspace -->
	<div class="stage-grid">
		<!-- Left: Architecture Rationale & Capability Gauges -->
		<article class="panel stage-doc" aria-live="polite">
			<div class="stage-badges">
				<span class="tag tag-terracotta">{stage.codeName}</span>
				<span class="tag tag-teal">Autonomía fiable: {stage.durationCap}</span>
			</div>

			<h3>{stage.title}</h3>
			<p class="stage-exp">{stage.explanation}</p>

			<div class="callout callout-terracotta">
				<div class="callout-title">Fallo que resuelve este nivel</div>
				<p>{stage.solvesFailure}</p>
			</div>

			<div class="additions-block">
				<h4>Qué se añade a la arquitectura</h4>
				<ul>
					{#each stage.keyAdditions as add (add)}
						<li>{add}</li>
					{/each}
				</ul>
			</div>

			<div class="maturity-block">
				<div class="mat-head">
					<h4>Perfil de madurez del harness</h4>
					<span class="mono">{stage.inspiredBy}</span>
				</div>

				<div class="bars-list">
					{#each scoreMetrics as m (m.key)}
						<div class="bar-row">
							<div class="bar-label">
								<span>{m.label}</span>
								<strong class="mono">{stage.scores[m.key]}%</strong>
							</div>
							<div class="bar-track">
								<div
									class={[
										'bar-fill',
										{
											'fill-high': stage.scores[m.key] >= 80,
											'fill-mid': stage.scores[m.key] >= 45 && stage.scores[m.key] < 80
										}
									]}
									style={`width: ${stage.scores[m.key]}%`}
								></div>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<div class="stage-nav">
				<button
					type="button"
					class="btn"
					id="blueprint-prev"
					disabled={currentLevel === 1}
					onclick={() => (currentLevel = Math.max(1, currentLevel - 1))}
				>
					← Nivel anterior
				</button>
				<button
					type="button"
					class="btn btn-primary"
					id="blueprint-next"
					disabled={currentLevel === BLUEPRINT_STAGES.length}
					onclick={() => (currentLevel = Math.min(BLUEPRINT_STAGES.length, currentLevel + 1))}
				>
					Avanzar al Nivel 0{Math.min(BLUEPRINT_STAGES.length, currentLevel + 1)} →
				</button>
			</div>
		</article>

		<!-- Right: Progressive Annotated Code Panel -->
		<div class="terminal-panel code-stage">
			<div class="code-stage-head">
				<span class="mono">harness-nivel-0{stage.level}.ts</span>
				<span class="mono diff-legend">+ líneas añadidas en este nivel</span>
			</div>

			<div class="code-lines" role="region" aria-label={`Código del ${stage.codeName}`}>
				{#each stage.code as row, i (i)}
					<div class={['code-line', { added: Boolean(row.added) }]}>
						<span class="ln mono">{(i + 1).toString().padStart(2, '0')}</span>
						<span class="gutter mono">{row.added ? '+' : ' '}</span>
						<span class="src mono">{row.line}</span>
					</div>
				{/each}
			</div>
		</div>
	</div>
</div>

<style>
	.blueprint-wrap {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.stepper-bar {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.6rem;
	}

	.step-pill {
		text-align: left;
		display: flex;
		flex-direction: column;
		gap: 0.18rem;
		padding: 0.78rem 0.85rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule);
		background: var(--surface);
		cursor: pointer;
		transition:
			border-color var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out);
	}

	.step-pill:hover {
		background: var(--paper-subtle);
		border-color: var(--rule-strong);
	}

	.step-pill.completed {
		border-top: 3px solid var(--teal);
	}

	.step-pill.active {
		border-color: var(--terracotta);
		border-top: 3px solid var(--terracotta);
		box-shadow: var(--shadow-paper);
	}

	.step-num {
		font-size: 0.7rem;
		color: var(--ink-muted);
	}

	.step-pill.active .step-num {
		color: var(--terracotta);
		font-weight: 600;
	}

	.step-name {
		font-size: var(--text-sm);
		font-weight: 700;
		color: var(--ink);
	}

	.step-cap {
		font-size: 0.68rem;
		color: var(--ink-muted);
	}

	.stage-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr);
		gap: 1.5rem;
		align-items: start;
	}

	.stage-doc {
		padding: 1.6rem 1.7rem;
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.stage-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.stage-doc h3 {
		margin-top: -0.25rem;
	}

	.stage-exp {
		font-size: var(--text-sm);
		line-height: 1.7;
		margin: 0;
	}

	.additions-block h4 {
		margin-bottom: 0.45rem;
	}

	.additions-block ul {
		margin: 0;
		padding-left: 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: var(--text-sm);
		color: var(--ink-secondary);
	}

	.maturity-block {
		padding-top: 1rem;
		border-top: 1px solid var(--rule-subtle);
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.mat-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.45rem;
	}

	.mat-head span {
		font-size: 0.7rem;
		color: var(--ink-muted);
	}

	.bars-list {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.bar-row {
		display: flex;
		flex-direction: column;
		gap: 0.22rem;
	}

	.bar-label {
		display: flex;
		justify-content: space-between;
		font-size: var(--text-xs);
		color: var(--ink-secondary);
	}

	.bar-track {
		height: 8px;
		border-radius: 4px;
		background: var(--tray);
		overflow: hidden;
	}

	.bar-fill {
		height: 100%;
		border-radius: 4px;
		background: var(--crimson);
		transition: width 320ms var(--ease-out);
	}

	.bar-fill.fill-mid {
		background: var(--ochre);
	}

	.bar-fill.fill-high {
		background: var(--teal);
	}

	.stage-nav {
		display: flex;
		justify-content: space-between;
		gap: 0.75rem;
		padding-top: 0.9rem;
		border-top: 1px solid var(--rule);
	}

	.code-stage {
		overflow: hidden;
	}

	.code-stage-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
		padding: 0.78rem 1.05rem;
		background: var(--terminal-surface);
		border-bottom: 1px solid var(--terminal-rule);
		font-size: 0.74rem;
		color: var(--terminal-ink);
	}

	.diff-legend {
		color: var(--terminal-teal);
		font-size: 0.7rem;
	}

	.code-lines {
		padding: 0.85rem 0;
		overflow-x: auto;
	}

	.code-line {
		display: grid;
		grid-template-columns: 36px 20px 1fr;
		padding: 0.16rem 0.9rem;
		font-size: 0.78rem;
		line-height: 1.6;
		color: hsl(38, 16%, 84%);
		white-space: pre;
	}

	.code-line.added {
		background: hsla(174, 52%, 56%, 0.12);
		color: var(--terminal-ink);
	}

	.ln {
		color: hsl(220, 10%, 44%);
		user-select: none;
	}

	.gutter {
		color: var(--terminal-teal);
		font-weight: 700;
		user-select: none;
	}

	@media (max-width: 980px) {
		.stepper-bar {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.stage-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 540px) {
		.stepper-bar {
			grid-template-columns: 1fr;
		}
		.stage-doc {
			padding: 1.25rem;
		}
	}
</style>
