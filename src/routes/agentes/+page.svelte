<script lang="ts">
	import AgentComparisonLab from '#lib/components/AgentComparisonLab.svelte';
</script>

<svelte:head>
	<title>Pi, Hermes, OpenHands y SWE-agent — Análisis Open Source</title>
	<meta
		name="description"
		content="Análisis arquitectónico basado en código fuente real de Pi (earendil-works/pi), Hermes Agent (NousResearch/hermes-agent), OpenHands y SWE-agent."
	/>
</svelte:head>

<section class="page-intro">
	<div class="container">
		<span class="eyebrow">Sección 03 · Código Fuente Real</span>
		<h1>Anatomía comparada de agentes open source: Pi, Hermes, OpenHands y SWE-agent</h1>
		<p class="lead">
			El ecosistema open source de 2026 converge en las mismas verdades fundamentales (estado durable,
			compactación segura, herramientas acotadas), pero divergió en dos filosofías fascinantes: el
			<strong>minimalismo radical componible</strong> de <strong>Pi</strong> frente al
			<strong>harness auto-evolutivo 24/7</strong> con baterías incluidas de <strong>Hermes</strong>.
		</p>
	</div>
</section>

<section class="section">
	<div class="container">
		<AgentComparisonLab />
	</div>
</section>

<section class="section">
	<div class="container">
		<div class="takeaways-grid">
			<article class="panel take-card">
				<span class="tag tag-teal">Lección de Pi</span>
				<h3>Menos prompt del sistema = menos ruido atencional</h3>
				<p>
					Al reducir las primitivas base a <code>read</code>, <code>write</code>, <code>edit</code> y
					<code>bash</code> y mover subagentes o sandboxing a extensiones y paquetes (<code>pi-durable</code>),
					Pi evita que el modelo desperdicie atención en instrucciones contradictorias.
				</p>
			</article>

			<article class="panel take-card">
				<span class="tag tag-terracotta">Lección de Hermes</span>
				<h3>Los fallos de larga duración exigen guardias deterministas</h3>
				<p>
					Archivos como <code>turn_stop_gates.py</code>, <code>verification_stop.py</code> y
					<code>repetition_guard.py</code> demuestran que en producción no basta confiar en el modelo:
					el código Python del harness debe interceptar cierres sin pruebas y sanear bucles degenerativos.
				</p>
			</article>

			<article class="panel take-card">
				<span class="tag tag-ochre">Lección de OpenHands y SWE-agent</span>
				<h3>Event sourcing + ACI multiplican la reproducibilidad</h3>
				<p>
					Tratar cada acción y observación como un log inmutable (OpenHands) y diseñar herramientas pensadas
					para LLMs con auto-linting (SWE-agent) transforma experimentos frágiles en sistemas auditables.
				</p>
			</article>
		</div>
	</div>
</section>

<style>
	.takeaways-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.15rem;
	}

	.take-card {
		padding: 1.4rem 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		align-items: flex-start;
	}

	.take-card h3 {
		font-size: 1.2rem;
	}

	.take-card p {
		font-size: var(--text-sm);
		margin: 0;
	}

	@media (max-width: 900px) {
		.takeaways-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
