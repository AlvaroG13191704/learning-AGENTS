<script lang="ts">
	import AnatomyExplorer from '#lib/components/AnatomyExplorer.svelte';

	const secrets = [
		{
			num: '01',
			title: 'La memoria de trabajo no es la fuente de verdad',
			body: 'Ningún agente sostiene horas dentro de una sola ventana de contexto. El contexto funciona como RAM volátil; la verdad vive en disco: Git, logs append-only JSONL/SQLite, archivos de progreso y criterios estructurados en JSON.'
		},
		{
			num: '02',
			title: 'Ventanas renovables y compactación atómica',
			body: 'Cuando el contexto cruza ~75%, el harness comprime el bloque central sin partir pares tool_call/tool_result (Hermes) o poda ramas fallidas y releva hacia una sesión fresca con handoff limpio (Pi / Anthropic).'
		},
		{
			num: '03',
			title: 'Defensa activa contra el Goal Drift',
			body: 'Arike et al. (2025) y Menon et al. (2026) probaron que al crecer el contexto los LLMs ceden al pattern-matching. Trabajar una submeta a la vez contra un checklist inmutable evita desviaciones y contaminación heredada.'
		},
		{
			num: '04',
			title: 'Stop Gates deterministas (cero "fe ciega")',
			body: 'El agente no decide libremente cuándo terminó. Puertas de parada en el harness interceptan cierres sin tests frescos, diagnósticos LSP pendientes o bucles degenerativos de repetición.'
		}
	];

	const labs = [
		{
			href: '/simulador',
			num: '02',
			title: 'Simulador Multi-Hora y Compactación',
			desc: 'Activa o apaga compactación, anclaje en disco y Stop Gates para ver en vivo cómo un agente colapsa por drift o completa 6 horas verificadas.',
			cta: 'Abrir simulador →'
		},
		{
			href: '/agentes',
			num: '03',
			title: 'Análisis de Pi, Hermes, OpenHands y SWE-agent',
			desc: 'Inspección directa de código fuente real: minimalismo en earendil-works/pi frente al harness 24/7 auto-evolutivo de NousResearch/hermes-agent.',
			cta: 'Explorar arquitecturas →'
		},
		{
			href: '/construir',
			num: '04',
			title: 'Cómo construir un agente (Nivel 01 → 05)',
			desc: 'Guía progresiva de ingeniería: pasa de un bucle ReAct de 20 líneas a un harness durable resistente a crashes y deriva.',
			cta: 'Ver blueprint paso a paso →'
		},
		{
			href: '/papers',
			num: '05',
			title: 'Biblioteca de 14 Papers (2022–2026)',
			desc: 'De ReAct, Reflexion, Voyager y MemGPT hasta Evaluating Goal Drift, Inherited Drift, HORIZON, OneDayAgent y Steering Agents.',
			cta: 'Consultar papers →'
		}
	];
</script>

<svelte:head>
	<title>Agentes Autónomos — Anatomía, Largo Horizonte y Análisis Open Source</title>
	<meta
		name="description"
		content="Guía interactiva y monografía técnica sobre cómo funcionan los agentes autónomos de IA, cómo sostienen tareas durante horas sin desviarse, análisis de Pi y Hermes, y papers científicos."
	/>
</svelte:head>

<!-- Hero Thesis -->
<section class="hero">
	<div class="container hero-grid">
		<div class="hero-copy">
			<span class="eyebrow">Monografía Interactiva · Ingeniería de Agentes</span>
			<h1>Cómo funcionan los agentes autónomos y cómo logran trabajar <em>durante horas</em> sin perder el rumbo</h1>
			<p class="lead">
				Un modelo de lenguaje es estático por naturaleza: recibe texto y devuelve texto. La autonomía real
				nace del <strong>harness</strong> que lo rodea —un bucle de control con herramientas acotadas,
				memoria externa durable, compactación quirúrgica y verificación determinista.
			</p>
			<div class="hero-actions">
				<a href="/simulador" class="btn btn-primary" id="hero-cta-sim">
					Probar el simulador de 6 horas →
				</a>
				<a href="/agentes" class="btn" id="hero-cta-agents">
					Comparar Pi vs. Hermes
				</a>
			</div>
		</div>

		<!-- Concise Structural Formula Card -->
		<aside class="panel thesis-card" aria-label="Ecuación estructural de un agente autónomo">
			<div class="thesis-head">
				<span class="mono">ECUACIÓN DE AUTONOMÍA</span>
				<span class="mono">LLM ≠ AGENTE</span>
			</div>

			<div class="equation-stack">
				<div class="eq-row">
					<span class="mono eq-sym">M</span>
					<div>
						<strong>Modelo (LLM)</strong>
						<p>Motor de razonamiento y síntesis de acciones sin estado propio.</p>
					</div>
				</div>
				<div class="eq-row">
					<span class="mono eq-sym">+</span>
					<div>
						<strong>Harness (Bucle + ACI)</strong>
						<p>Ciclo cerrado, herramientas ergonómicas, truncado y sandboxing.</p>
					</div>
				</div>
				<div class="eq-row">
					<span class="mono eq-sym">+</span>
					<div>
						<strong>Memoria Externa Durable</strong>
						<p>Git, SQLite/JSONL, <code>feature_list.json</code> y <code>progress.txt</code>.</p>
					</div>
				</div>
				<div class="eq-row">
					<span class="mono eq-sym">+</span>
					<div>
						<strong>Verificación y Control de Drift</strong>
						<p>Compactación segura, Stop Gates de pruebas y supervisión de meta.</p>
					</div>
				</div>
			</div>

			<div class="thesis-foot mono">
				Basado en código de Pi, Hermes, OpenHands, SWE-agent y 14 papers (2022–2026).
			</div>
		</aside>
	</div>
</section>

<!-- Why multi-hour runs are hard & how they work -->
<section class="section">
	<div class="container">
		<div class="block-head">
			<span class="eyebrow">El problema del largo horizonte</span>
			<h2>Por qué un agente ingenuo falla en 15 minutos — y qué permite correr por horas</h2>
			<p class="lead">
				En 2024 el fallo típico de un agente era un error en un paso aislado. En 2026, el fallo dominante
				es una <em>trayectoria desviada</em>: el modelo tomó una decisión razonable hace tres horas, el
				contexto acumuló ruido y terminó resolviendo el problema equivocado o declarando victoria antes de
				tiempo.
			</p>
		</div>

		<div class="secrets-grid">
			{#each secrets as sec (sec.num)}
				<article class="panel secret-card">
					<span class="mono secret-num">{sec.num}</span>
					<h3>{sec.title}</h3>
					<p>{sec.body}</p>
				</article>
			{/each}
		</div>
	</div>
</section>

<!-- Interactive 6-Layer Anatomy Explorer -->
<section class="section">
	<div class="container">
		<AnatomyExplorer />
	</div>
</section>

<!-- Pathways to the other 4 interactive sections -->
<section class="section">
	<div class="container">
		<div class="block-head">
			<span class="eyebrow">Continúa el recorrido</span>
			<h2>Cuatro laboratorios para experimentar y profundizar</h2>
		</div>

		<div class="labs-grid">
			{#each labs as lab (lab.href)}
				<a href={lab.href} class="panel lab-link-card" id={`home-lab-${lab.num}`}>
					<span class="mono lab-num">Sección {lab.num}</span>
					<h3>{lab.title}</h3>
					<p>{lab.desc}</p>
					<span class="lab-cta">{lab.cta}</span>
				</a>
			{/each}
		</div>
	</div>
</section>

<style>
	.hero {
		padding: clamp(2.6rem, 5.5vw, 4.4rem) 0 clamp(2.4rem, 4.5vw, 3.8rem);
		border-bottom: 1px solid var(--rule);
	}

	.hero-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(300px, 0.9fr);
		gap: clamp(1.75rem, 4vw, 3.2rem);
		align-items: center;
	}

	.hero-copy h1 {
		margin-bottom: 1.05rem;
	}

	.hero-copy h1 em {
		font-style: italic;
		color: var(--terracotta);
	}

	.hero-actions {
		margin-top: 1.6rem;
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.thesis-card {
		padding: 1.35rem 1.45rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.thesis-head {
		display: flex;
		justify-content: space-between;
		font-size: 0.7rem;
		color: var(--ink-muted);
		padding-bottom: 0.65rem;
		border-bottom: 1px solid var(--rule);
		letter-spacing: 0.05em;
	}

	.equation-stack {
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}

	.eq-row {
		display: grid;
		grid-template-columns: 28px 1fr;
		gap: 0.7rem;
		align-items: start;
	}

	.eq-sym {
		width: 26px;
		height: 26px;
		border-radius: 5px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		background: var(--paper-subtle);
		border: 1px solid var(--rule);
		font-size: 0.78rem;
		font-weight: 700;
		color: var(--terracotta);
		margin-top: 0.1rem;
	}

	.eq-row strong {
		display: block;
		font-size: var(--text-sm);
		color: var(--ink);
		margin-bottom: 0.1rem;
	}

	.eq-row p {
		font-size: var(--text-xs);
		line-height: 1.48;
		margin: 0;
	}

	.thesis-foot {
		padding-top: 0.75rem;
		border-top: 1px solid var(--rule-subtle);
		font-size: 0.7rem;
		color: var(--ink-muted);
	}

	.block-head {
		margin-bottom: 1.85rem;
	}

	.block-head h2 {
		margin-bottom: 0.65rem;
		max-width: 28ch;
	}

	.secrets-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 1rem;
	}

	.secret-card {
		padding: 1.3rem 1.35rem;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.secret-num {
		font-size: 0.74rem;
		font-weight: 600;
		color: var(--terracotta);
	}

	.secret-card h3 {
		font-size: 1.15rem;
		line-height: 1.25;
	}

	.secret-card p {
		font-size: var(--text-sm);
		line-height: 1.62;
		margin: 0;
	}

	.labs-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.1rem;
	}

	.lab-link-card {
		padding: 1.45rem 1.55rem;
		text-decoration: none;
		color: inherit;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		transition:
			transform var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out),
			box-shadow var(--dur-fast) var(--ease-out);
	}

	.lab-link-card:hover {
		transform: translateY(-2px);
		border-color: var(--terracotta);
		box-shadow: var(--shadow-elevated);
	}

	.lab-num {
		font-size: 0.72rem;
		color: var(--ink-muted);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	.lab-link-card h3 {
		font-size: 1.28rem;
		color: var(--ink);
	}

	.lab-link-card p {
		font-size: var(--text-sm);
		margin: 0;
	}

	.lab-cta {
		margin-top: auto;
		padding-top: 0.65rem;
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--terracotta);
	}

	@media (max-width: 1020px) {
		.hero-grid {
			grid-template-columns: 1fr;
		}
		.secrets-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 620px) {
		.secrets-grid,
		.labs-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
