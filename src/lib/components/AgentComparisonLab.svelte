<script lang="ts">
	import {
		COMPARISON_DIMENSIONS,
		OPEN_SOURCE_AGENTS,
		type AgentProfile
	} from '#lib/data/agents.ts';

	let selectedId = $state<AgentProfile['id']>('pi');
	let compareLeftId = $state<AgentProfile['id']>('pi');
	let compareRightId = $state<AgentProfile['id']>('hermes');

	const activeAgent = $derived(
		OPEN_SOURCE_AGENTS.find((a) => a.id === selectedId) ?? OPEN_SOURCE_AGENTS[0]
	);
	const leftAgent = $derived(
		OPEN_SOURCE_AGENTS.find((a) => a.id === compareLeftId) ?? OPEN_SOURCE_AGENTS[0]
	);
	const rightAgent = $derived(
		OPEN_SOURCE_AGENTS.find((a) => a.id === compareRightId) ?? OPEN_SOURCE_AGENTS[1]
	);
</script>

<div class="agents-lab">
	<!-- Architectural Philosophy Spectrum -->
	<section class="panel spectrum-card" aria-labelledby="spectrum-heading">
		<div class="spectrum-head">
			<div>
				<span class="eyebrow">Espectro de diseño en 2026</span>
				<h2 id="spectrum-heading">Minimalismo componible vs. Harness completo 24/7</h2>
			</div>
			<p class="spectrum-note">
				Haz clic en cualquier agente para inspeccionar su arquitectura interna y archivos reales del
				repositorio.
			</p>
		</div>

		<div class="spectrum-track-wrap">
			<div class="spectrum-labels mono">
				<span>← Minimalismo Radical (núcleo pequeño + extensiones)</span>
				<span>Harness Baterías Incluidas (memoria + cron + gates) →</span>
			</div>

			<div class="spectrum-track">
				<div class="spectrum-line"></div>
				{#each OPEN_SOURCE_AGENTS as agent (agent.id)}
					<button
						type="button"
						id={`spectrum-node-${agent.id}`}
						class={['spectrum-node', { active: selectedId === agent.id }]}
						style={`left: ${agent.philosophyAxis}%`}
						onclick={() => (selectedId = agent.id)}
					>
						<span class="node-dot"></span>
						<span class="node-title">{agent.name}</span>
						<span class="node-stars mono">{agent.starsLabel}</span>
					</button>
				{/each}
			</div>
		</div>

		<!-- Mobile-friendly agent selector pills -->
		<div class="agent-tabs" role="tablist" aria-label="Seleccionar agente open source">
			{#each OPEN_SOURCE_AGENTS as agent (agent.id)}
				<button
					type="button"
					role="tab"
					id={`agent-tab-${agent.id}`}
					aria-selected={selectedId === agent.id}
					class={['agent-tab', { active: selectedId === agent.id }]}
					onclick={() => (selectedId = agent.id)}
				>
					<div class="tab-top">
						<strong>{agent.name}</strong>
						<span class="mono">{agent.starsLabel}</span>
					</div>
					<span class="tab-repo mono">{agent.repo}</span>
				</button>
			{/each}
		</div>
	</section>

	<!-- Deep Dissection of Selected Agent -->
	<section class="panel profile-card" id="agent-profile-inspector" aria-live="polite">
		<div class="profile-header">
			<div>
				<div class="profile-badges">
					<span class="tag tag-terracotta">{activeAgent.language}</span>
					<span class="tag tag-teal">{activeAgent.starsLabel}</span>
					<span class="tag">{activeAgent.creator}</span>
				</div>
				<h3>{activeAgent.name}</h3>
				<p class="profile-tagline">{activeAgent.tagline}</p>
			</div>
			<a
				href={activeAgent.url}
				target="_blank"
				rel="noreferrer"
				class="btn"
				id={`repo-link-${activeAgent.id}`}
			>
				Ver {activeAgent.repo} ↗
			</a>
		</div>

		<p class="profile-summary">{activeAgent.summary}</p>

		<div class="profile-grid">
			<div class="profile-col">
				<h4>Módulos reales inspeccionados en el código</h4>
				<ul class="module-list">
					{#each activeAgent.keyFiles as file (file.path)}
						<li>
							<code class="mod-path">{file.path}</code>
							<span class="mod-role">{file.role}</span>
						</li>
					{/each}
				</ul>

				<div class="tradeoffs-grid">
					<div class="trade-box trade-pro">
						<span class="mono trade-title">Fortalezas clave</span>
						<ul>
							{#each activeAgent.tradeoffs.strengths as s (s)}
								<li>{s}</li>
							{/each}
						</ul>
					</div>
					<div class="trade-box trade-con">
						<span class="mono trade-title">Compromisos (Trade-offs)</span>
						<ul>
							{#each activeAgent.tradeoffs.limits as l (l)}
								<li>{l}</li>
							{/each}
						</ul>
					</div>
				</div>
			</div>

			<div class="profile-col">
				<div class="terminal-panel code-box">
					<div class="code-head">
						<span class="mono">{activeAgent.codeExcerptTitle}</span>
						<span class="mono lang-pill">{activeAgent.codeExcerptLang}</span>
					</div>
					<pre><code>{activeAgent.codeExcerpt}</code></pre>
				</div>

				<div class="callout horizon-box">
					<div class="callout-title">Horizonte de autonomía</div>
					<p>{activeAgent.autonomyHorizon}</p>
				</div>
			</div>
		</div>
	</section>

	<!-- Interactive Side-by-Side Diff Matrix -->
	<section class="compare-section" aria-labelledby="compare-heading">
		<div class="compare-head">
			<div>
				<span class="eyebrow">Comparativa directa</span>
				<h2 id="compare-heading">Duelo arquitectónico lado a lado</h2>
				<p class="lead">
					Compara dos agentes open source dimensión por dimensión (por defecto:
					<strong>Pi vs. Hermes</strong>, los dos polos más influyentes del ecosistema actual).
				</p>
			</div>

			<div class="compare-selectors">
				<label class="sel-wrap" for="compare-left">
					<span class="mono">Agente A</span>
					<select id="compare-left" bind:value={compareLeftId}>
						{#each OPEN_SOURCE_AGENTS as a (a.id)}
							<option value={a.id}>{a.name} ({a.repo})</option>
						{/each}
					</select>
				</label>
				<span class="vs-badge mono">VS</span>
				<label class="sel-wrap" for="compare-right">
					<span class="mono">Agente B</span>
					<select id="compare-right" bind:value={compareRightId}>
						{#each OPEN_SOURCE_AGENTS as a (a.id)}
							<option value={a.id}>{a.name} ({a.repo})</option>
						{/each}
					</select>
				</label>
			</div>
		</div>

		<div class="panel matrix-wrap">
			<div class="matrix-header">
				<div class="mh-dim mono">Dimensión</div>
				<div class="mh-agent">
					<strong>{leftAgent.name}</strong>
					<span class="mono">{leftAgent.repo}</span>
				</div>
				<div class="mh-agent">
					<strong>{rightAgent.name}</strong>
					<span class="mono">{rightAgent.repo}</span>
				</div>
			</div>

			{#each COMPARISON_DIMENSIONS as dim (dim.key)}
				<div class="matrix-row">
					<div class="mr-dim">{dim.label}</div>
					<div class="mr-cell">{leftAgent[dim.key]}</div>
					<div class="mr-cell">{rightAgent[dim.key]}</div>
				</div>
			{/each}
		</div>
	</section>
</div>

<style>
	.agents-lab {
		display: flex;
		flex-direction: column;
		gap: 2.25rem;
	}

	.spectrum-card {
		padding: 1.5rem 1.7rem;
		display: flex;
		flex-direction: column;
		gap: 1.35rem;
	}

	.spectrum-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-end;
		gap: 1rem;
	}

	.spectrum-note {
		font-size: var(--text-sm);
		max-width: 40ch;
		margin: 0;
	}

	.spectrum-track-wrap {
		padding: 0.75rem 0.5rem 0.25rem;
	}

	.spectrum-labels {
		display: flex;
		justify-content: space-between;
		font-size: 0.72rem;
		color: var(--ink-muted);
		margin-bottom: 1.1rem;
		gap: 1rem;
	}

	.spectrum-track {
		position: relative;
		height: 76px;
		margin: 0 2.5rem;
	}

	.spectrum-line {
		position: absolute;
		left: 0;
		right: 0;
		top: 16px;
		height: 3px;
		border-radius: 2px;
		background: linear-gradient(90deg, var(--teal) 0%, var(--ochre) 52%, var(--terracotta) 100%);
	}

	.spectrum-node {
		position: absolute;
		top: 0;
		transform: translateX(-50%);
		background: none;
		border: none;
		cursor: pointer;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.22rem;
		padding: 0.2rem 0.45rem;
	}

	.node-dot {
		width: 16px;
		height: 16px;
		margin-top: 6px;
		border-radius: 50%;
		background: var(--surface);
		border: 2.5px solid var(--ink);
		transition:
			transform var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out);
	}

	.spectrum-node.active .node-dot {
		background: var(--terracotta);
		border-color: var(--terracotta-deep);
		transform: scale(1.25);
	}

	.node-title {
		font-size: var(--text-xs);
		font-weight: 700;
		color: var(--ink);
		white-space: nowrap;
	}

	.node-stars {
		font-size: 0.67rem;
		color: var(--ink-muted);
	}

	.agent-tabs {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.65rem;
	}

	.agent-tab {
		text-align: left;
		padding: 0.78rem 0.9rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule);
		background: var(--paper);
		cursor: pointer;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		transition:
			border-color var(--dur-fast) var(--ease-out),
			background-color var(--dur-fast) var(--ease-out);
	}

	.agent-tab:hover {
		border-color: var(--rule-strong);
	}

	.agent-tab.active {
		background: var(--surface);
		border-color: var(--terracotta);
		box-shadow: inset 0 -3px 0 var(--terracotta);
	}

	.tab-top {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		font-size: var(--text-sm);
		color: var(--ink);
	}

	.tab-top span {
		font-size: 0.72rem;
		color: var(--teal);
	}

	.tab-repo {
		font-size: 0.7rem;
		color: var(--ink-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.profile-card {
		padding: 1.75rem 1.85rem;
		display: flex;
		flex-direction: column;
		gap: 1.3rem;
	}

	.profile-header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid var(--rule);
	}

	.profile-badges {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		margin-bottom: 0.55rem;
	}

	.profile-header h3 {
		font-size: var(--text-2xl);
		margin-bottom: 0.25rem;
	}

	.profile-tagline {
		font-size: var(--text-md);
		color: var(--ink-secondary);
		margin: 0;
	}

	.profile-summary {
		font-size: var(--text-base);
		line-height: 1.72;
		max-width: 82ch;
		margin: 0;
	}

	.profile-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
		gap: 1.5rem;
		align-items: start;
	}

	.profile-col {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}

	.module-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.module-list li {
		display: flex;
		flex-direction: column;
		gap: 0.22rem;
		padding: 0.7rem 0.85rem;
		border-radius: var(--radius-sm);
		background: var(--paper);
		border: 1px solid var(--rule-subtle);
	}

	.mod-path {
		font-size: 0.75rem;
		align-self: flex-start;
		word-break: break-all;
	}

	.mod-role {
		font-size: var(--text-xs);
		color: var(--ink-secondary);
	}

	.tradeoffs-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
	}

	.trade-box {
		padding: 0.85rem 0.95rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule);
		background: var(--paper);
	}

	.trade-pro {
		border-top: 3px solid var(--teal);
	}
	.trade-con {
		border-top: 3px solid var(--ochre);
	}

	.trade-title {
		display: block;
		font-size: 0.7rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--ink);
		margin-bottom: 0.5rem;
	}

	.trade-box ul {
		margin: 0;
		padding-left: 1.05rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		font-size: var(--text-xs);
		color: var(--ink-secondary);
	}

	.code-box {
		overflow: hidden;
	}

	.code-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
		padding: 0.7rem 1rem;
		background: var(--terminal-surface);
		border-bottom: 1px solid var(--terminal-rule);
		font-size: 0.73rem;
		color: var(--terminal-ink);
	}

	.lang-pill {
		color: var(--terminal-ochre);
		text-transform: uppercase;
		font-size: 0.67rem;
	}

	.code-box pre {
		margin: 0;
		padding: 1rem 1.1rem;
		font-size: 0.77rem;
		line-height: 1.62;
		overflow-x: auto;
		color: var(--terminal-ink);
	}

	.horizon-box p {
		font-size: var(--text-sm);
		margin: 0;
	}

	/* Side-by-side matrix */
	.compare-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-end;
		gap: 1.25rem;
		margin-bottom: 1.25rem;
	}

	.compare-head h2 {
		margin-bottom: 0.5rem;
	}

	.compare-selectors {
		display: flex;
		align-items: flex-end;
		gap: 0.65rem;
		flex-wrap: wrap;
	}

	.sel-wrap {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.sel-wrap span {
		font-size: 0.7rem;
		color: var(--ink-muted);
		text-transform: uppercase;
	}

	.sel-wrap select {
		padding: 0.5rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule-strong);
		background: var(--surface);
		color: var(--ink);
		font-size: var(--text-xs);
		font-weight: 600;
		cursor: pointer;
	}

	.vs-badge {
		padding: 0.45rem 0.55rem;
		font-size: 0.72rem;
		font-weight: 700;
		color: var(--terracotta);
	}

	.matrix-wrap {
		overflow: hidden;
	}

	.matrix-header,
	.matrix-row {
		display: grid;
		grid-template-columns: 205px minmax(0, 1fr) minmax(0, 1fr);
	}

	.matrix-header {
		background: var(--paper-subtle);
		border-bottom: 1px solid var(--rule-strong);
	}

	.mh-dim,
	.mh-agent {
		padding: 0.9rem 1.1rem;
		display: flex;
		flex-direction: column;
		gap: 0.12rem;
	}

	.mh-dim {
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--ink-muted);
		justify-content: center;
	}

	.mh-agent {
		border-left: 1px solid var(--rule);
	}

	.mh-agent strong {
		font-family: var(--font-serif);
		font-size: 1.1rem;
		color: var(--ink);
	}

	.mh-agent span {
		font-size: 0.71rem;
		color: var(--ink-muted);
	}

	.matrix-row {
		border-bottom: 1px solid var(--rule-subtle);
	}

	.matrix-row:last-child {
		border-bottom: none;
	}

	.mr-dim {
		padding: 1rem 1.1rem;
		font-size: var(--text-xs);
		font-weight: 700;
		color: var(--ink);
		background: hsla(38, 24%, 93%, 0.42);
	}

	.mr-cell {
		padding: 1rem 1.15rem;
		border-left: 1px solid var(--rule-subtle);
		font-size: var(--text-sm);
		line-height: 1.62;
		color: var(--ink-secondary);
	}

	@media (max-width: 960px) {
		.spectrum-track-wrap {
			display: none;
		}
		.agent-tabs {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.profile-grid {
			grid-template-columns: 1fr;
		}
		.matrix-header {
			display: none;
		}
		.matrix-row {
			grid-template-columns: 1fr;
		}
		.mr-cell {
			border-left: none;
			border-top: 1px solid var(--rule-subtle);
		}
	}

	@media (max-width: 560px) {
		.agent-tabs,
		.tradeoffs-grid {
			grid-template-columns: 1fr;
		}
		.profile-card {
			padding: 1.25rem;
		}
	}
</style>
