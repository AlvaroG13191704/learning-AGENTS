<script lang="ts">
	import {
		PAPER_CATEGORIES,
		RESEARCH_PAPERS,
		type PaperCategory
	} from '#lib/data/papers.ts';

	let activeCategory = $state<'all' | PaperCategory>('all');
	let searchQuery = $state<string>('');
	let expandedId = $state<string | null>('anthropic-harness-2025');

	const filteredPapers = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return RESEARCH_PAPERS.filter((p) => {
			const matchCat = activeCategory === 'all' || p.category === activeCategory;
			if (!matchCat) return false;
			if (!q) return true;
			return (
				p.title.toLowerCase().includes(q) ||
				p.shortName.toLowerCase().includes(q) ||
				p.authors.toLowerCase().includes(q) ||
				p.keyFinding.toLowerCase().includes(q) ||
				p.arxivId.toLowerCase().includes(q)
			);
		});
	});

	const milestones = [
		{
			era: '2022 – 2023',
			title: 'El Bucle y la Memoria Verbal',
			papers: 'ReAct · Reflexion · Voyager · MemGPT',
			summary:
				'Nace el ciclo acción-observación, la reflexión verbal sobre errores, bibliotecas de skills y la analogía RAM/Disco.'
		},
		{
			era: '2024',
			title: 'Ergonomía de Código (ACI & CodeAct)',
			papers: 'CodeAct · SWE-agent',
			summary:
				'Se demuestra empíricamente que el diseño de herramientas y ejecutar código directo multiplican el éxito en repositorios reales.'
		},
		{
			era: '2025',
			title: 'Diagnóstico del Drift y Harnesses',
			papers: 'Goal Drift Evals · Anthropic Long-Running Harnesses',
			summary:
				'El problema central cambia: ya no es acertar un paso, sino evitar deriva y victorias prematuras a través de múltiples ventanas.'
		},
		{
			era: '2026',
			title: 'Horizonte Largo, Rescate y Steering',
			papers: 'Inherited Drift · HORIZON · OpenHands SDK · OneDayAgent · Steering',
			summary:
				'Surgen harnesses portables con event sourcing, limpieza de trayectorias contaminadas y agentes supervisores entrenados con RL.'
		}
	];

	function categoryLabel(cat: PaperCategory): string {
		return PAPER_CATEGORIES.find((c) => c.id === cat)?.label ?? cat;
	}
</script>

<div class="papers-lab">
	<!-- Research Evolution Timeline -->
	<section class="panel timeline-card" aria-labelledby="timeline-heading">
		<span class="eyebrow">Evolución científica (2022 → 2026)</span>
		<h2 id="timeline-heading">Cómo cambió el problema central en 4 años</h2>

		<div class="timeline-grid">
			{#each milestones as m (m.era)}
				<div class="era-box">
					<span class="mono era-year">{m.era}</span>
					<h4>{m.title}</h4>
					<p class="era-papers mono">{m.papers}</p>
					<p class="era-summary">{m.summary}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Filter & Search Controls -->
	<div class="filter-bar">
		<div class="cat-pills" role="tablist" aria-label="Filtrar papers por tema">
			{#each PAPER_CATEGORIES as cat (cat.id)}
				<button
					type="button"
					role="tab"
					id={`paper-cat-${cat.id}`}
					aria-selected={activeCategory === cat.id}
					class={['cat-btn', { active: activeCategory === cat.id }]}
					onclick={() => (activeCategory = cat.id)}
				>
					{cat.label}
				</button>
			{/each}
		</div>

		<div class="search-wrap">
			<label for="paper-search" class="sr-only">Buscar papers</label>
			<input
				id="paper-search"
				type="search"
				placeholder="Buscar autor, arXiv ID, drift, MemGPT..."
				bind:value={searchQuery}
			/>
		</div>
	</div>

	<!-- Papers List -->
	<div class="papers-count mono">
		Mostrando {filteredPapers.length} de {RESEARCH_PAPERS.length} publicaciones verificadas
	</div>

	<div class="papers-grid">
		{#each filteredPapers as paper (paper.id)}
			<article id={paper.id} class={['panel paper-card', { open: expandedId === paper.id }]}>
				<div class="paper-top">
					<div class="paper-tags">
						<span class="tag tag-terracotta">{paper.arxivId}</span>
						<span class="tag tag-teal">{paper.month}</span>
						<span class="tag">{categoryLabel(paper.category)}</span>
					</div>
					<a href={paper.url} target="_blank" rel="noreferrer" class="paper-ext mono">
						Fuente original ↗
					</a>
				</div>

				<h3>{paper.shortName} — {paper.title}</h3>
				<p class="paper-authors">{paper.authors}</p>

				<div class="metric-strip">
					<span class="mono metric-k">HALLAZGO / MÉTRICA:</span>
					<span>{paper.metricHighlight}</span>
				</div>

				<p class="paper-finding">{paper.keyFinding}</p>

				{#if expandedId === paper.id}
					<div class="paper-expanded">
						<div class="exp-col">
							<span class="mono exp-label">Problema que aborda</span>
							<p>{paper.problemSolved}</p>
						</div>
						<div class="exp-col">
							<span class="mono exp-label">Traducción a arquitectura de agentes</span>
							<p>{paper.architecturalImpact}</p>
						</div>
					</div>
				{/if}

				<div class="paper-foot">
					<div class="used-list">
						<span class="mono used-label">Visible en:</span>
						{#each paper.usedBy as ref (ref)}
							<span class="used-chip">{ref}</span>
						{/each}
					</div>
					<button
						type="button"
						class="btn btn-sm"
						id={`toggle-paper-${paper.id}`}
						aria-expanded={expandedId === paper.id}
						onclick={() => (expandedId = expandedId === paper.id ? null : paper.id)}
					>
						{expandedId === paper.id ? 'Ocultar análisis' : 'Ver impacto arquitectónico'}
					</button>
				</div>
			</article>
		{/each}
	</div>
</div>

<style>
	.papers-lab {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.timeline-card {
		padding: 1.55rem 1.7rem;
	}

	.timeline-card h2 {
		margin-bottom: 1.35rem;
	}

	.timeline-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 1rem;
	}

	.era-box {
		padding: 1rem 1.05rem;
		border-radius: var(--radius-sm);
		background: var(--paper);
		border: 1px solid var(--rule-subtle);
		border-top: 3px solid var(--ink);
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.era-box:nth-child(2) {
		border-top-color: var(--teal);
	}
	.era-box:nth-child(3) {
		border-top-color: var(--ochre);
	}
	.era-box:nth-child(4) {
		border-top-color: var(--terracotta);
	}

	.era-year {
		font-size: 0.73rem;
		font-weight: 600;
		color: var(--terracotta);
	}

	.era-papers {
		font-size: 0.7rem;
		color: var(--teal-deep);
		margin: 0;
	}

	.era-summary {
		font-size: var(--text-xs);
		margin: 0;
		line-height: 1.55;
	}

	.filter-bar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.85rem;
	}

	.cat-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
	}

	.cat-btn {
		padding: 0.46rem 0.82rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule);
		background: var(--surface);
		color: var(--ink-secondary);
		font-size: var(--text-xs);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out),
			color var(--dur-fast) var(--ease-out);
	}

	.cat-btn:hover {
		border-color: var(--rule-strong);
		color: var(--ink);
	}

	.cat-btn.active {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--surface);
	}

	.search-wrap input {
		min-width: 260px;
		padding: 0.5rem 0.8rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule-strong);
		background: var(--surface);
		color: var(--ink);
		font-size: var(--text-xs);
	}

	.papers-count {
		font-size: 0.75rem;
		color: var(--ink-muted);
	}

	.papers-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.15rem;
	}

	.paper-card {
		padding: 1.35rem 1.45rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		scroll-margin-top: calc(var(--header-h) + 1.5rem);
	}

	.paper-card.open {
		border-color: var(--rule-strong);
		box-shadow: var(--shadow-elevated);
	}

	.paper-top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
	}

	.paper-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	.paper-ext {
		font-size: 0.73rem;
		font-weight: 600;
		text-decoration: none;
	}

	.paper-ext:hover {
		text-decoration: underline;
	}

	.paper-card h3 {
		font-size: 1.2rem;
		line-height: 1.25;
	}

	.paper-authors {
		font-size: 0.78rem;
		color: var(--ink-muted);
		margin: -0.35rem 0 0;
	}

	.metric-strip {
		padding: 0.52rem 0.72rem;
		border-radius: var(--radius-xs);
		background: var(--teal-soft);
		border: 1px solid hsla(178, 56%, 27%, 0.2);
		font-size: var(--text-xs);
		color: var(--teal-deep);
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: baseline;
	}

	.metric-k {
		font-size: 0.67rem;
		font-weight: 700;
	}

	.paper-finding {
		font-size: var(--text-sm);
		line-height: 1.62;
		margin: 0;
	}

	.paper-expanded {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
		padding: 0.9rem;
		border-radius: var(--radius-sm);
		background: var(--paper);
		border: 1px solid var(--rule-subtle);
	}

	.exp-label {
		display: block;
		font-size: 0.68rem;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--terracotta);
		margin-bottom: 0.3rem;
	}

	.exp-col p {
		font-size: var(--text-xs);
		line-height: 1.55;
		margin: 0;
	}

	.paper-foot {
		margin-top: auto;
		padding-top: 0.75rem;
		border-top: 1px solid var(--rule-subtle);
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.65rem;
	}

	.used-list {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
	}

	.used-label {
		font-size: 0.69rem;
		color: var(--ink-muted);
	}

	.used-chip {
		font-size: 0.7rem;
		padding: 0.12rem 0.42rem;
		border-radius: 3px;
		background: var(--paper-subtle);
		color: var(--ink);
		font-weight: 500;
	}

	@media (max-width: 980px) {
		.timeline-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.papers-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 580px) {
		.timeline-grid,
		.paper-expanded {
			grid-template-columns: 1fr;
		}
		.search-wrap,
		.search-wrap input {
			width: 100%;
			min-width: 0;
		}
	}
</style>
