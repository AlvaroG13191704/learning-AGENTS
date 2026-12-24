<script lang="ts">
	import {
		generateSimulation,
		SIM_SCENARIOS,
		type CompactionMode,
		type DriftPressure,
		type ScenarioId,
		type SimConfig,
		type TraceEventKind
	} from '#lib/data/simulator.ts';

	let scenario = $state<ScenarioId>('oauth-migration');
	let compaction = $state<CompactionMode>('tree-handoff');
	let goalAnchoring = $state<boolean>(true);
	let stopGates = $state<boolean>(true);
	let driftPressure = $state<DriftPressure>('high');

	let currentIndex = $state<number>(0);
	let isPlaying = $state<boolean>(false);
	let speedMs = $state<number>(1100);

	const config = $derived<SimConfig>({
		scenario,
		compaction,
		goalAnchoring,
		stopGates,
		driftPressure
	});

	const steps = $derived(generateSimulation(config));
	const safeIndex = $derived(Math.min(currentIndex, steps.length - 1));
	const currentStep = $derived(steps[safeIndex]);
	const visibleHistory = $derived(steps.slice(0, safeIndex + 1));
	const activeScenario = $derived(
		SIM_SCENARIOS.find((s) => s.id === scenario) ?? SIM_SCENARIOS[0]
	);

	// Reset progress when configuration changes
	function resetAndApply(fn: () => void) {
		isPlaying = false;
		fn();
		currentIndex = 0;
	}

	function applyPreset(preset: 'fragile' | 'compaction-only' | 'production') {
		isPlaying = false;
		currentIndex = 0;
		if (preset === 'fragile') {
			compaction = 'none';
			goalAnchoring = false;
			stopGates = false;
			driftPressure = 'high';
		} else if (preset === 'compaction-only') {
			compaction = 'middle-summary';
			goalAnchoring = false;
			stopGates = false;
			driftPressure = 'high';
		} else {
			compaction = 'tree-handoff';
			goalAnchoring = true;
			stopGates = true;
			driftPressure = 'high';
		}
	}

	function togglePlay() {
		if (safeIndex >= steps.length - 1) {
			currentIndex = 0;
			isPlaying = true;
			return;
		}
		isPlaying = !isPlaying;
	}

	function stepForward() {
		isPlaying = false;
		if (safeIndex < steps.length - 1) {
			currentIndex = safeIndex + 1;
		}
	}

	function stepBack() {
		isPlaying = false;
		if (safeIndex > 0) {
			currentIndex = safeIndex - 1;
		}
	}

	function jumpToEnd() {
		isPlaying = false;
		currentIndex = steps.length - 1;
	}

	function resetSim() {
		isPlaying = false;
		currentIndex = 0;
	}

	$effect(() => {
		if (!isPlaying) return;
		const timer = setInterval(() => {
			if (currentIndex < steps.length - 1) {
				currentIndex += 1;
			} else {
				isPlaying = false;
			}
		}, speedMs);
		return () => clearInterval(timer);
	});

	function formatTime(minutes: number): string {
		const h = Math.floor(minutes / 60);
		const m = minutes % 60;
		return `${h}h ${m.toString().padStart(2, '0')}m`;
	}

	function badgeColor(kind: TraceEventKind): string {
		switch (kind) {
			case 'INIT':
				return 'ev-init';
			case 'TOOL':
				return 'ev-tool';
			case 'COMPACTION':
				return 'ev-compact';
			case 'HANDOFF':
				return 'ev-handoff';
			case 'STOP_GATE':
				return 'ev-gate';
			case 'DRIFT':
				return 'ev-drift';
			case 'CHECKPOINT':
			case 'COMPLETE':
				return 'ev-ok';
			case 'CRASH':
				return 'ev-crash';
			default:
				return 'ev-obs';
		}
	}

	const totalUsedTokens = $derived(
		currentStep.tokens.system +
			currentStep.tokens.goalAnchor +
			currentStep.tokens.summary +
			currentStep.tokens.activeWork
	);
	const usagePct = $derived(
		Math.min(100, Math.round((totalUsedTokens / currentStep.tokens.maxBudget) * 100))
	);

	// SVG Sparkline coordinates for Goal Adherence over visible turns
	const chartPath = $derived.by(() => {
		const w = 440;
		const h = 116;
		const padX = 16;
		const padY = 12;
		const maxTurns = Math.max(steps.length - 1, 1);
		const pts = visibleHistory.map((s, idx) => {
			const x = padX + (idx / maxTurns) * (w - padX * 2);
			const y = padY + ((100 - s.adherence) / 100) * (h - padY * 2);
			return `${x.toFixed(1)},${y.toFixed(1)}`;
		});
		return pts.join(' ');
	});

	const chartPoints = $derived.by(() => {
		const w = 440;
		const h = 116;
		const padX = 16;
		const padY = 12;
		const maxTurns = Math.max(steps.length - 1, 1);
		return visibleHistory.map((s, idx) => ({
			x: padX + (idx / maxTurns) * (w - padX * 2),
			y: padY + ((100 - s.adherence) / 100) * (h - padY * 2),
			kind: s.eventKind,
			turn: s.turn,
			adherence: s.adherence
		}));
	});
	const activePreset = $derived.by(() => {
		if (compaction === 'none' && !goalAnchoring && !stopGates) return 'fragile';
		if (compaction === 'middle-summary' && !goalAnchoring && !stopGates) return 'compaction-only';
		if (compaction === 'tree-handoff' && goalAnchoring && stopGates) return 'production';
		return 'custom';
	});
</script>

<div class="sim-wrapper">
	<!-- Presets & Controls Bar -->
	<div class="panel controls-card">
		<div class="presets-row">
			<span class="mono control-label">Experimentos rápidos:</span>
			<div class="preset-btns">
				<button
					type="button"
					class={['btn btn-sm', { 'btn-teal': activePreset === 'fragile' }]}
					aria-pressed={activePreset === 'fragile'}
					id="preset-fragile"
					onclick={() => applyPreset('fragile')}
				>
					1. Agente Frágil (sin defensas)
				</button>
				<button
					type="button"
					class={['btn btn-sm', { 'btn-teal': activePreset === 'compaction-only' }]}
					aria-pressed={activePreset === 'compaction-only'}
					id="preset-compaction-only"
					onclick={() => applyPreset('compaction-only')}
				>
					2. Solo Compactación (falla por drift)
				</button>
				<button
					type="button"
					class={['btn btn-sm', { 'btn-teal': activePreset === 'production' }]}
					aria-pressed={activePreset === 'production'}
					id="preset-production"
					onclick={() => applyPreset('production')}
				>
					3. Harness Completo (6h verificadas)
				</button>
			</div>
		</div>

		<div class="config-grid">
			<div class="config-group">
				<label for="sim-scenario" class="config-title">Tarea de largo horizonte</label>
				<select
					id="sim-scenario"
					value={scenario}
					onchange={(e) =>
						resetAndApply(() => (scenario = (e.currentTarget.value as ScenarioId) ?? 'oauth-migration'))}
				>
					{#each SIM_SCENARIOS as sc (sc.id)}
						<option value={sc.id}>{sc.title} ({sc.estimatedHours})</option>
					{/each}
				</select>
			</div>

			<div class="config-group">
				<label for="sim-compaction" class="config-title">Estrategia de contexto</label>
				<select
					id="sim-compaction"
					value={compaction}
					onchange={(e) =>
						resetAndApply(() => (compaction = e.currentTarget.value as CompactionMode))}
				>
					<option value="none">Apagada (riesgo de overflow)</option>
					<option value="middle-summary">Compactación Media (estilo Hermes)</option>
					<option value="tree-handoff">Árbol + Handoff Limpio (estilo Pi / Anthropic)</option>
				</select>
			</div>

			<div class="config-group">
				<label for="sim-pressure" class="config-title">Presión de Goal Drift</label>
				<select
					id="sim-pressure"
					value={driftPressure}
					onchange={(e) =>
						resetAndApply(() => (driftPressure = e.currentTarget.value as DriftPressure))}
				>
					<option value="low">Baja (entorno limpio)</option>
					<option value="medium">Media (distractores ocasionales)</option>
					<option value="high">Alta (tests flaky, logs ruidosos, TODOs)</option>
				</select>
			</div>

			<div class="config-toggles">
				<label class="toggle-item" for="toggle-anchor">
					<input
						id="toggle-anchor"
						type="checkbox"
						checked={goalAnchoring}
						onchange={(e) => resetAndApply(() => (goalAnchoring = e.currentTarget.checked))}
					/>
					<span>
						<strong>Anclaje en disco</strong>
						<small>feature_list.json + progress.txt + git</small>
					</span>
				</label>

				<label class="toggle-item" for="toggle-gates">
					<input
						id="toggle-gates"
						type="checkbox"
						checked={stopGates}
						onchange={(e) => resetAndApply(() => (stopGates = e.currentTarget.checked))}
					/>
					<span>
						<strong>Stop Gates</strong>
						<small>bloquea cierre sin tests frescos</small>
					</span>
				</label>
			</div>
		</div>

		<div class="playback-bar">
			<div class="playback-actions">
				<button type="button" class="btn btn-primary" id="sim-play-btn" onclick={togglePlay}>
					{isPlaying
						? 'Pausar'
						: safeIndex >= steps.length - 1
							? 'Reproducir de nuevo'
							: 'Ejecutar simulación'}
				</button>
				<button
					type="button"
					class="btn"
					id="sim-prev-btn"
					disabled={safeIndex === 0}
					onclick={stepBack}
				>
					← Anterior
				</button>
				<button
					type="button"
					class="btn"
					id="sim-next-btn"
					disabled={safeIndex >= steps.length - 1}
					onclick={stepForward}
				>
					Paso siguiente →
				</button>
				<button type="button" class="btn" id="sim-end-btn" onclick={jumpToEnd}>
					Ir al resultado
				</button>
				<button type="button" class="btn" id="sim-reset-btn" onclick={resetSim}>
					Reiniciar
				</button>
			</div>

			<div class="speed-box">
				<span class="mono">Velocidad:</span>
				<button
					type="button"
					class={['speed-btn', { active: speedMs === 1400 }]}
					onclick={() => (speedMs = 1400)}
				>
					1×
				</button>
				<button
					type="button"
					class={['speed-btn', { active: speedMs === 750 }]}
					onclick={() => (speedMs = 750)}
				>
					2×
				</button>
				<button
					type="button"
					class={['speed-btn', { active: speedMs === 360 }]}
					onclick={() => (speedMs = 360)}
				>
					4×
				</button>
			</div>
		</div>
	</div>

	<!-- Goal banner -->
	<div class="goal-strip">
		<span class="mono goal-tag">META ASIGNADA:</span>
		<span class="goal-text">{activeScenario.goalPrompt}</span>
	</div>

	<!-- Live Telemetry Grid -->
	<div class="sim-stage">
		<!-- Left: Metrics, Context Gauge, Drift Chart & Feature List -->
		<div class="metrics-col">
			<!-- KPI Strip -->
			<div class="kpi-row">
				<div class="panel kpi">
					<span class="kpi-label">Tiempo simulado</span>
					<strong class="kpi-val num">{formatTime(currentStep.elapsedMinutes)}</strong>
				</div>
				<div class="panel kpi">
					<span class="kpi-label">Ventana / Sesión</span>
					<strong class="kpi-val num">Sesión #{currentStep.session}</strong>
				</div>
				<div class="panel kpi">
					<span class="kpi-label">Turno</span>
					<strong class="kpi-val num">{currentStep.turn} / {steps.length}</strong>
				</div>
				<div class="panel kpi">
					<span class="kpi-label">Adherencia a Meta</span>
					<strong
						class={[
							'kpi-val num',
							{
								'val-good': currentStep.adherence >= 80,
								'val-warn': currentStep.adherence >= 50 && currentStep.adherence < 80,
								'val-bad': currentStep.adherence < 50
							}
						]}
					>
						{currentStep.adherence}%
					</strong>
				</div>
			</div>

			<!-- Context Window Segmented Gauge -->
			<div class="panel gauge-card">
				<div class="card-head">
					<h4>Ventana de Contexto (RAM del agente)</h4>
					<span class="mono usage-readout">
						{totalUsedTokens}k / {currentStep.tokens.maxBudget}k tokens ({usagePct}%)
					</span>
				</div>

				<div class="ctx-bar-wrap">
					<div class="ctx-bar" aria-label={`Uso de contexto: ${usagePct}%`}>
						<div
							class="seg seg-system"
							style={`width: ${(currentStep.tokens.system / currentStep.tokens.maxBudget) * 100}%`}
							title={`System prompt: ${currentStep.tokens.system}k`}
						></div>
						<div
							class="seg seg-goal"
							style={`width: ${(currentStep.tokens.goalAnchor / currentStep.tokens.maxBudget) * 100}%`}
							title={`Anclaje de meta: ${currentStep.tokens.goalAnchor}k`}
						></div>
						<div
							class="seg seg-summary"
							style={`width: ${(currentStep.tokens.summary / currentStep.tokens.maxBudget) * 100}%`}
							title={`Resumen compactado: ${currentStep.tokens.summary}k`}
						></div>
						<div
							class="seg seg-active"
							style={`width: ${(currentStep.tokens.activeWork / currentStep.tokens.maxBudget) * 100}%`}
							title={`Turnos y tool outputs activos: ${currentStep.tokens.activeWork}k`}
						></div>
					</div>
					<div class="threshold-line" style="left: 75%" title="Umbral de compactación (75%)">
						<span>75% umbral</span>
					</div>
				</div>

				<div class="ctx-legend">
					<span><i class="dot dot-system"></i> System ({currentStep.tokens.system}k)</span>
					<span><i class="dot dot-goal"></i> Meta / Plan ({currentStep.tokens.goalAnchor}k)</span>
					<span><i class="dot dot-summary"></i> Resumen ({currentStep.tokens.summary}k)</span>
					<span><i class="dot dot-active"></i> Turnos activos ({currentStep.tokens.activeWork}k)</span>
				</div>
			</div>

			<!-- Goal Adherence vs Drift SVG Chart -->
			<div class="panel chart-card">
				<div class="card-head">
					<h4>Curva de Adherencia vs. Goal Drift</h4>
					<span class="mono phase-pill">{currentStep.phaseLabel}</span>
				</div>

				<svg viewBox="0 0 440 124" class="drift-svg" role="img" aria-label="Gráfica de adherencia a la meta">
					<!-- Reference horizontal guidelines -->
					<line x1="16" y1="12" x2="424" y2="12" stroke="hsl(36, 15%, 86%)" stroke-width="1" />
					<line
						x1="16"
						y1="58"
						x2="424"
						y2="58"
						stroke="hsl(35, 78%, 40%)"
						stroke-width="1"
						stroke-dasharray="4 4"
						opacity="0.6"
					/>
					<line x1="16" y1="104" x2="424" y2="104" stroke="hsl(36, 15%, 86%)" stroke-width="1" />

					<text x="424" y="23" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="hsl(220, 9%, 47%)">100%</text>
					<text x="424" y="54" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="hsl(35, 78%, 35%)">50% zona drift</text>

					{#if visibleHistory.length > 1}
						<polyline
							fill="none"
							stroke="hsl(178, 56%, 27%)"
							stroke-width="2.2"
							stroke-linejoin="round"
							stroke-linecap="round"
							points={chartPath}
						/>
					{/if}

					{#each chartPoints as pt (pt.turn)}
						<circle
							cx={pt.x}
							cy={pt.y}
							r={pt.turn === currentStep.turn ? 5 : 3.2}
							fill={pt.kind === 'DRIFT' || pt.kind === 'CRASH'
								? 'hsl(356, 66%, 44%)'
								: pt.kind === 'HANDOFF' || pt.kind === 'COMPACTION'
									? 'hsl(35, 78%, 42%)'
									: pt.kind === 'STOP_GATE'
										? 'hsl(14, 72%, 44%)'
										: 'hsl(178, 56%, 27%)'}
							stroke="hsl(40, 32%, 99%)"
							stroke-width="1.2"
						/>
					{/each}
				</svg>
			</div>

			<!-- External feature_list.json State -->
			<div class="panel features-card">
				<div class="card-head">
					<h4>{goalAnchoring ? 'Estado en disco: feature_list.json' : 'Progreso real (sin checklist en disco)'}</h4>
					<span class="mono">
						{currentStep.features.filter((f) => f.status === 'passing').length}/{currentStep.features.length} verificadas
					</span>
				</div>

				<ul class="feature-list">
					{#each currentStep.features as feat (feat.id)}
						<li class={`feat-row status-${feat.status}`}>
							<span class="mono feat-id">{feat.id}</span>
							<span class="feat-label">{feat.label}</span>
							<span class="mono feat-badge">
								{#if feat.status === 'passing'}
									passes: true
								{:else if feat.status === 'in_progress'}
									en curso
								{:else if feat.status === 'claimed_unverified'}
									sin probar!
								{:else}
									passes: false
								{/if}
							</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>

		<!-- Right: Dark Graphite Execution Trace Terminal + Outcome Diagnostic -->
		<div class="trace-col">
			<div class="terminal-panel trace-terminal">
				<div class="term-header">
					<span class="mono term-title">TRAZA DE EJECUCIÓN DEL HARNESS</span>
					<span class="mono term-sub">
						{compaction === 'none'
							? 'sin compactación'
							: compaction === 'middle-summary'
								? 'compactación media'
								: 'árbol + handoff'}
					</span>
				</div>

				<div class="term-body" id="sim-trace-log">
					{#each visibleHistory as item (item.turn)}
						<div class={['trace-entry', { 'is-current': item.turn === currentStep.turn }]}>
							<div class="trace-meta">
								<span class={`ev-badge ${badgeColor(item.eventKind)}`}>{item.eventKind}</span>
								<span class="mono">T{item.turn.toString().padStart(2, '0')}</span>
								<span class="mono">S{item.session}</span>
								<span class="mono">{formatTime(item.elapsedMinutes)}</span>
							</div>
							<div class="trace-headline">{item.headline}</div>
							<p class="trace-detail">{item.detail}</p>
							{#if item.toolCommand}
								<div class="trace-cmd mono">$ {item.toolCommand}</div>
							{/if}
							{#if item.driftAlert}
								<div class="trace-alert">⚠ {item.driftAlert}</div>
							{/if}
						</div>
					{/each}
				</div>
			</div>

			{#if currentStep.isTerminal}
				<div
					class={[
						'panel outcome-card',
						{
							'outcome-ok': currentStep.outcome === 'success',
							'outcome-fail': currentStep.outcome !== 'success'
						}
					]}
					id="sim-outcome-card"
				>
					<span class="mono outcome-eyebrow">
						{currentStep.outcome === 'success'
							? 'DIAGNÓSTICO FINAL · AUTONOMÍA SOSTENIDA'
							: 'DIAGNÓSTICO FINAL · FALLO DE LARGO HORIZONTE'}
					</span>
					<h4>{currentStep.headline}</h4>
					<p>{currentStep.detail}</p>
					{#if currentStep.outcome === 'context_overflow'}
						<p class="outcome-hint">
							<strong>Cómo corregirlo:</strong> activa la <em>Compactación Media</em> o el
							<em>Árbol + Handoff Limpio</em> para liberar la RAM de contexto antes del 75%.
						</p>
					{:else if currentStep.outcome === 'drifted'}
						<p class="outcome-hint">
							<strong>Cómo corregirlo:</strong> activa el <em>Anclaje en disco</em> (feature_list.json +
							progress.txt) para que las presiones del entorno no desplacen la meta (Arike et al., 2025).
						</p>
					{:else if currentStep.outcome === 'premature_victory'}
						<p class="outcome-hint">
							<strong>Cómo corregirlo:</strong> activa los <em>Stop Gates</em> y el <em>Anclaje en disco</em>
							para bloquear cierres prematuros sin evidencia fresca de tests (Anthropic, 2025; Hermes).
						</p>
					{:else}
						<p class="outcome-hint">
							<strong>Conclusión clave:</strong> el agente no "memorizó" 6 horas dentro de un solo prompt;
							el harness orquestó relevos limpios, estado externo y verificación determinista.
						</p>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	.sim-wrapper {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.controls-card {
		padding: 1.25rem 1.4rem;
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}

	.presets-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--rule-subtle);
	}

	.control-label {
		font-size: var(--text-xs);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--ink-muted);
	}

	.preset-btns {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.config-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(230px, 1.1fr);
		gap: 1rem;
		align-items: start;
	}

	.config-group {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.config-title {
		font-size: var(--text-xs);
		font-weight: 600;
		color: var(--ink);
	}

	select {
		width: 100%;
		padding: 0.52rem 0.65rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule-strong);
		background: var(--paper);
		color: var(--ink);
		font-size: var(--text-xs);
		cursor: pointer;
	}

	.config-toggles {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.toggle-item {
		display: flex;
		align-items: flex-start;
		gap: 0.55rem;
		padding: 0.45rem 0.6rem;
		border-radius: var(--radius-sm);
		background: var(--paper);
		border: 1px solid var(--rule-subtle);
		cursor: pointer;
		font-size: var(--text-xs);
	}

	.toggle-item input {
		margin-top: 0.18rem;
		accent-color: var(--terracotta);
		width: 15px;
		height: 15px;
		cursor: pointer;
	}

	.toggle-item span {
		display: flex;
		flex-direction: column;
		line-height: 1.25;
	}

	.toggle-item small {
		color: var(--ink-muted);
		font-size: 0.7rem;
	}

	.playback-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding-top: 0.9rem;
		border-top: 1px solid var(--rule-subtle);
	}

	.playback-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.speed-box {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-size: var(--text-xs);
		color: var(--ink-muted);
	}

	.speed-btn {
		padding: 0.28rem 0.55rem;
		border-radius: var(--radius-xs);
		border: 1px solid var(--rule);
		background: var(--paper);
		color: var(--ink-secondary);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		cursor: pointer;
	}

	.speed-btn.active {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--surface);
	}

	.goal-strip {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.65rem;
		padding: 0.85rem 1.15rem;
		border-radius: var(--radius-sm);
		background: var(--paper-subtle);
		border: 1px solid var(--rule);
		font-size: var(--text-sm);
	}

	.goal-tag {
		font-size: 0.72rem;
		font-weight: 600;
		color: var(--terracotta);
	}

	.goal-text {
		color: var(--ink);
		font-weight: 500;
	}

	.sim-stage {
		display: grid;
		grid-template-columns: minmax(0, 1.04fr) minmax(0, 1.06fr);
		gap: 1.35rem;
		align-items: start;
	}

	.metrics-col,
	.trace-col {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.kpi-row {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.65rem;
	}

	.kpi {
		padding: 0.8rem 0.85rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.kpi-label {
		font-size: 0.71rem;
		color: var(--ink-muted);
	}

	.kpi-val {
		font-size: 1.15rem;
		color: var(--ink);
	}

	.val-good {
		color: var(--teal);
	}
	.val-warn {
		color: var(--ochre);
	}
	.val-bad {
		color: var(--crimson);
	}

	.gauge-card,
	.chart-card,
	.features-card {
		padding: 1.1rem 1.2rem;
	}

	.card-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.8rem;
	}

	.usage-readout {
		font-size: 0.76rem;
		color: var(--ink-secondary);
	}

	.ctx-bar-wrap {
		position: relative;
		padding-bottom: 1.35rem;
	}

	.ctx-bar {
		height: 22px;
		width: 100%;
		border-radius: var(--radius-xs);
		background: var(--tray);
		border: 1px solid var(--rule);
		overflow: hidden;
		display: flex;
	}

	.seg {
		height: 100%;
		transition: width var(--dur-med) var(--ease-out);
	}

	.seg-system {
		background: hsl(220, 16%, 24%);
	}
	.seg-goal {
		background: var(--teal);
	}
	.seg-summary {
		background: var(--ochre);
	}
	.seg-active {
		background: var(--terracotta);
	}

	.threshold-line {
		position: absolute;
		top: -3px;
		bottom: 18px;
		width: 1.5px;
		background: var(--ink);
		opacity: 0.55;
	}

	.threshold-line span {
		position: absolute;
		top: 26px;
		left: 50%;
		transform: translateX(-50%);
		font-family: var(--font-mono);
		font-size: 0.65rem;
		color: var(--ink-muted);
		white-space: nowrap;
	}

	.ctx-legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem;
		font-size: 0.73rem;
		color: var(--ink-secondary);
	}

	.ctx-legend span {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}

	.dot {
		width: 9px;
		height: 9px;
		border-radius: 2px;
		display: inline-block;
	}

	.dot-system {
		background: hsl(220, 16%, 24%);
	}
	.dot-goal {
		background: var(--teal);
	}
	.dot-summary {
		background: var(--ochre);
	}
	.dot-active {
		background: var(--terracotta);
	}

	.phase-pill {
		font-size: 0.72rem;
		padding: 0.16rem 0.5rem;
		border-radius: var(--radius-xs);
		background: var(--paper-subtle);
		border: 1px solid var(--rule);
		color: var(--ink);
	}

	.drift-svg {
		width: 100%;
		height: auto;
		display: block;
		background: var(--paper);
		border: 1px solid var(--rule-subtle);
		border-radius: var(--radius-xs);
	}

	.feature-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.feat-row {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 0.65rem;
		padding: 0.52rem 0.68rem;
		border-radius: var(--radius-xs);
		background: var(--paper);
		border: 1px solid var(--rule-subtle);
		font-size: var(--text-xs);
	}

	.feat-id {
		font-weight: 600;
		color: var(--ink-muted);
	}

	.feat-label {
		color: var(--ink);
	}

	.feat-badge {
		font-size: 0.69rem;
		padding: 0.12rem 0.42rem;
		border-radius: 3px;
		background: var(--tray);
		color: var(--ink-secondary);
	}

	.feat-row.status-passing {
		border-left: 3px solid var(--teal);
	}
	.feat-row.status-passing .feat-badge {
		background: var(--teal-soft);
		color: var(--teal-deep);
	}

	.feat-row.status-in_progress {
		border-left: 3px solid var(--terracotta);
	}
	.feat-row.status-in_progress .feat-badge {
		background: var(--terracotta-soft);
		color: var(--terracotta-deep);
	}

	.feat-row.status-claimed_unverified {
		border-left: 3px solid var(--crimson);
	}
	.feat-row.status-claimed_unverified .feat-badge {
		background: var(--crimson-soft);
		color: var(--crimson);
	}

	/* Dark Graphite Execution Trace Terminal */
	.trace-terminal {
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.term-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.78rem 1rem;
		background: var(--terminal-surface);
		border-bottom: 1px solid var(--terminal-rule);
		font-size: 0.72rem;
	}

	.term-title {
		color: var(--terminal-ink);
		font-weight: 600;
		letter-spacing: 0.05em;
	}

	.term-sub {
		color: var(--terminal-muted);
	}

	.term-body {
		padding: 0.9rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		max-height: 580px;
		overflow-y: auto;
	}

	.trace-entry {
		padding: 0.75rem 0.85rem;
		border-radius: var(--radius-sm);
		background: hsla(220, 14%, 17%, 0.65);
		border: 1px solid var(--terminal-rule);
		opacity: 0.84;
		transition: opacity var(--dur-fast) var(--ease-out);
	}

	.trace-entry.is-current {
		opacity: 1;
		background: hsl(220, 14%, 18%);
		border-color: hsl(220, 12%, 34%);
	}

	.trace-meta {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		font-size: 0.7rem;
		color: var(--terminal-muted);
		margin-bottom: 0.35rem;
	}

	.ev-badge {
		font-family: var(--font-mono);
		font-size: 0.66rem;
		font-weight: 600;
		padding: 0.1rem 0.42rem;
		border-radius: 3px;
		letter-spacing: 0.04em;
	}

	.ev-init {
		background: hsla(204, 65%, 68%, 0.16);
		color: var(--terminal-sky);
	}
	.ev-tool {
		background: hsla(38, 22%, 92%, 0.12);
		color: var(--terminal-ink);
	}
	.ev-compact,
	.ev-handoff {
		background: hsla(38, 86%, 62%, 0.16);
		color: var(--terminal-ochre);
	}
	.ev-gate {
		background: hsla(14, 82%, 64%, 0.18);
		color: var(--terminal-terracotta);
	}
	.ev-drift,
	.ev-crash {
		background: hsla(356, 78%, 66%, 0.2);
		color: var(--terminal-crimson);
	}
	.ev-ok {
		background: hsla(174, 52%, 56%, 0.18);
		color: var(--terminal-teal);
	}
	.ev-obs {
		background: hsla(220, 10%, 63%, 0.2);
		color: var(--terminal-muted);
	}

	.trace-headline {
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--terminal-ink);
		margin-bottom: 0.25rem;
	}

	.trace-detail {
		font-size: 0.8rem;
		line-height: 1.55;
		color: hsl(220, 10%, 76%);
		margin: 0;
	}

	.trace-cmd {
		margin-top: 0.48rem;
		padding: 0.36rem 0.55rem;
		border-radius: 4px;
		background: hsl(220, 18%, 9%);
		color: var(--terminal-teal);
		font-size: 0.72rem;
		overflow-x: auto;
	}

	.trace-alert {
		margin-top: 0.48rem;
		padding: 0.38rem 0.55rem;
		border-radius: 4px;
		background: hsla(356, 78%, 66%, 0.14);
		color: var(--terminal-crimson);
		font-size: 0.75rem;
		font-weight: 500;
	}

	.outcome-card {
		padding: 1.2rem 1.35rem;
		border-left-width: 4px;
	}

	.outcome-ok {
		border-left-color: var(--teal);
	}

	.outcome-fail {
		border-left-color: var(--crimson);
	}

	.outcome-eyebrow {
		display: block;
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		margin-bottom: 0.35rem;
		color: var(--ink-muted);
	}

	.outcome-card h4 {
		margin-bottom: 0.45rem;
	}

	.outcome-card p {
		font-size: var(--text-sm);
	}

	.outcome-hint {
		margin-top: 0.65rem;
		padding-top: 0.65rem;
		border-top: 1px solid var(--rule-subtle);
		color: var(--ink);
	}

	@media (max-width: 1020px) {
		.config-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.sim-stage {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 600px) {
		.config-grid {
			grid-template-columns: 1fr;
		}
		.kpi-row {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
