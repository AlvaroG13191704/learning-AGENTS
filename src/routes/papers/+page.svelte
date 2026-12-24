<script lang="ts">
	import PaperLibrary from '#lib/components/PaperLibrary.svelte';
</script>

<svelte:head>
	<title>Biblioteca de Papers (2022–2026) — Agentes Autónomos</title>
	<meta
		name="description"
		content="Catálogo interactivo y línea temporal de 14 papers académicos e informes de ingeniería sobre agentes autónomos, memoria virtual, ACI, goal drift y harnesses de largo horizonte."
	/>
</svelte:head>

<section class="page-intro">
	<div class="container">
		<span class="eyebrow">Sección 05 · Fundamento Científico</span>
		<h1>Papers fundacionales e investigación de largo horizonte (2022–2026)</h1>
		<p class="lead">
			Cada mecanismo demostrado en esta web —desde el bucle ReAct y la memoria virtual de MemGPT hasta
			las defensas contra <em>goal drift</em>, los harnesses de múltiples ventanas y el
			<em>steering</em> por aprendizaje por refuerzo— está anclado en publicaciones verificables.
		</p>
	</div>
</section>

<section class="section">
	<div class="container">
		<PaperLibrary />
	</div>
</section>
