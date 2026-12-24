<script lang="ts">
	import CompactionDissector from '#lib/components/CompactionDissector.svelte';
	import LongRunSimulator from '#lib/components/LongRunSimulator.svelte';
</script>

<svelte:head>
	<title>Simulador Multi-Hora y Compactación — Agentes Autónomos</title>
	<meta
		name="description"
		content="Simulador interactivo para experimentar cómo un agente autónomo corre durante horas sin desviarse de la meta mediante compactación, anclaje en disco y Stop Gates."
	/>
</svelte:head>

<section class="page-intro">
	<div class="container">
		<span class="eyebrow">Sección 02 · Laboratorio Interactivo</span>
		<h1>Cómo un agente corre durante horas sin perder el hilo</h1>
		<p class="lead">
			Experimenta directamente con los controles del harness. Prueba primero el
			<strong>Agente Frágil</strong> para observar el colapso por desbordamiento, deriva o victoria
			prematura; después activa el <strong>Harness Completo</strong> para ver cómo la compactación,
			<code>feature_list.json</code> y los <em>Stop Gates</em> sostienen el objetivo durante 5–6 horas.
		</p>
	</div>
</section>

<section class="section">
	<div class="container">
		<LongRunSimulator />
	</div>
</section>

<section class="section">
	<div class="container">
		<CompactionDissector />
	</div>
</section>

<section class="section">
	<div class="container">
		<div class="panel summary-strip">
			<div>
				<span class="eyebrow">Siguiente paso</span>
				<h3>¿Cómo implementan estos mecanismos los agentes open source reales?</h3>
				<p>
					Compara directamente los módulos reales de <strong>Pi</strong> (árboles JSONL y
					<code>pi-durable</code>) frente a <strong>Hermes</strong> (<code>trajectory_compressor.py</code>,
					<code>turn_stop_gates.py</code> y <code>repetition_guard.py</code>).
				</p>
			</div>
			<a href="/agentes" class="btn btn-primary">Ir al análisis de Pi y Hermes →</a>
		</div>
	</div>
</section>

<style>
	.summary-strip {
		padding: 1.65rem 1.85rem;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
	}

	.summary-strip h3 {
		margin-bottom: 0.4rem;
	}

	.summary-strip p {
		max-width: 64ch;
		font-size: var(--text-sm);
		margin: 0;
	}
</style>
