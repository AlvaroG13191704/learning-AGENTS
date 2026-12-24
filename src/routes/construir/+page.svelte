<script lang="ts">
	import BlueprintStepper from '#lib/components/BlueprintStepper.svelte';

	const checklist = [
		{
			area: '1. Ciclo e interfaz (ACI)',
			items: [
				'Trunca salidas largas (>12k chars) y vuelca el resto a un archivo temporal inspeccionable.',
				'Aplica timeouts estrictos a todo comando shell y serializa escrituras al mismo archivo.',
				'Rechaza ediciones con error sintáctico (linter) antes de guardar en disco.'
			]
		},
		{
			area: '2. Estado y durabilidad',
			items: [
				'Persiste cada turno y tool_result en JSONL o SQLite WAL ANTES de ejecutar el siguiente paso.',
				'Usa una fase inicializadora que cree un JSON verificable de submetas (passes: false) + progress.txt.',
				'Obliga a trabajar una submeta a la vez y cerrar cada hito con commit atómico en Git.'
			]
		},
		{
			area: '3. Contexto y anti-drift',
			items: [
				'Compacta al cruzar ~75% protegiendo cabeza, cola y sin partir pares <tool_call>/<tool_response>.',
				'Poda ramas de depuración fallidas para evitar Inherited Goal Drift en turnos futuros.',
				'Implementa Stop Gates: si hubo ediciones de código sin tests frescos, bloquea el cierre y pide evidencia.'
			]
		}
	];
</script>

<svelte:head>
	<title>Cómo Construir un Agente Autónomo — Blueprint Nivel 01 a 05</title>
	<meta
		name="description"
		content="Guía interactiva paso a paso para construir un agente autónomo desde un bucle ReAct mínimo hasta un harness durable de múltiples horas con Stop Gates y compactación."
	/>
</svelte:head>

<section class="page-intro">
	<div class="container">
		<span class="eyebrow">Sección 04 · Guía de Construcción</span>
		<h1>Cómo construir un agente autónomo: de 20 líneas a un harness de 8+ horas</h1>
		<p class="lead">
			Un error habitual al construir agentes es añadir diez frameworks o multi-agentes antes de resolver
			los fundamentos del bucle. Avanza por los <strong>5 niveles progresivos</strong> para ver qué
			exactamente añade cada capa y qué fallo real elimina.
		</p>
	</div>
</section>

<section class="section">
	<div class="container">
		<BlueprintStepper />
	</div>
</section>

<section class="section">
	<div class="container">
		<div class="check-head">
			<span class="eyebrow">Lista de verificación de ingeniería</span>
			<h2>Checklist mínimo antes de dejar un agente correr sin supervisión</h2>
		</div>

		<div class="check-grid">
			{#each checklist as group (group.area)}
				<div class="panel check-card">
					<h3>{group.area}</h3>
					<ul>
						{#each group.items as item (item)}
							<li>{item}</li>
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.check-head {
		margin-bottom: 1.5rem;
	}

	.check-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.15rem;
	}

	.check-card {
		padding: 1.4rem 1.5rem;
	}

	.check-card h3 {
		font-size: 1.18rem;
		margin-bottom: 0.75rem;
	}

	.check-card ul {
		margin: 0;
		padding-left: 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		font-size: var(--text-sm);
		color: var(--ink-secondary);
		line-height: 1.55;
	}

	@media (max-width: 900px) {
		.check-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
