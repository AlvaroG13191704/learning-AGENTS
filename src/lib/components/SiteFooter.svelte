<footer class="site-footer">
	<div class="container footer-grid">
		<div class="footer-col">
			<p class="footer-title">Agentes Autónomos — Guía Interactiva</p>
			<p class="footer-desc">
				Monografía técnica y laboratorio interactivo construido en Svelte 5 + SvelteKit para estudiar
				cómo operan los agentes autónomos de largo horizonte, cómo se evita el <em>goal drift</em> y
				qué patrones implementan sistemas open source reales.
			</p>
		</div>

		<div class="footer-col">
			<p class="footer-heading">Recorrido</p>
			<ul>
				<li><a href="/">01 · Anatomía de 6 capas</a></li>
				<li><a href="/simulador">02 · Simulador Multi-Hora y Compactación</a></li>
				<li><a href="/agentes">03 · Análisis de Pi, Hermes, OpenHands y SWE-agent</a></li>
				<li><a href="/construir">04 · Blueprint para construir un agente</a></li>
				<li><a href="/papers">05 · Biblioteca de 14 papers (2022–2026)</a></li>
			</ul>
		</div>

		<div class="footer-col">
			<p class="footer-heading">Repositorios Analizados</p>
			<ul>
				<li>
					<a href="https://github.com/earendil-works/pi" target="_blank" rel="noreferrer"
						>earendil-works/pi</a
					>
				</li>
				<li>
					<a href="https://github.com/NousResearch/hermes-agent" target="_blank" rel="noreferrer"
						>NousResearch/hermes-agent</a
					>
				</li>
				<li>
					<a href="https://github.com/OpenHands/OpenHands" target="_blank" rel="noreferrer"
						>OpenHands/OpenHands</a
					>
				</li>
				<li>
					<a href="https://github.com/SWE-agent/SWE-agent" target="_blank" rel="noreferrer"
						>SWE-agent/SWE-agent</a
					>
				</li>
			</ul>
		</div>
	</div>

	<div class="container footer-bottom">
		<span>Fundamentado en código fuente real e investigación revisada en arXiv (2022–2026).</span>
		<span class="mono">Svelte 5 · SvelteKit · Vanilla CSS</span>
	</div>
</footer>

<style>
	.site-footer {
		margin-top: 4rem;
		border-top: 1px solid var(--rule);
		background: var(--paper-subtle);
		padding: 3rem 0 2rem;
	}

	.footer-grid {
		display: grid;
		grid-template-columns: 1.6fr 1fr 1fr;
		gap: 2.5rem;
		padding-bottom: 2rem;
		border-bottom: 1px solid var(--rule);
	}

	.footer-title {
		font-family: var(--font-serif);
		font-size: 1.15rem;
		font-weight: 600;
		color: var(--ink);
		margin-bottom: 0.5rem;
	}

	.footer-desc {
		font-size: var(--text-sm);
		color: var(--ink-secondary);
		max-width: 44ch;
	}

	.footer-heading {
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ink-muted);
		margin-bottom: 0.75rem;
	}

	ul {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.42rem;
	}

	li a {
		font-size: var(--text-sm);
		color: var(--ink-secondary);
		text-decoration: none;
	}

	li a:hover {
		color: var(--terracotta);
		text-decoration: underline;
	}

	.footer-bottom {
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem;
		padding-top: 1.35rem;
		font-size: var(--text-xs);
		color: var(--ink-muted);
	}

	@media (max-width: 820px) {
		.footer-grid {
			grid-template-columns: 1fr;
			gap: 1.75rem;
		}
	}
</style>
