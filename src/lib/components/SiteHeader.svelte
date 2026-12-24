<script lang="ts">
	import { page } from '$app/state';

	const navItems = [
		{ href: '/', label: 'Anatomía', index: '01' },
		{ href: '/simulador', label: 'Simulador', index: '02' },
		{ href: '/agentes', label: 'Pi y Hermes', index: '03' },
		{ href: '/construir', label: 'Construir', index: '04' },
		{ href: '/papers', label: 'Papers', index: '05' }
	];

	let mobileOpen = $state(false);

	function isActive(href: string, pathname: string): boolean {
		if (href === '/') return pathname === '/';
		return pathname === href || pathname.startsWith(`${href}/`);
	}
</script>

<header class="masthead">
	<div class="container masthead-inner">
		<a href="/" class="brand" id="nav-brand" onclick={() => (mobileOpen = false)}>
			<svg class="brand-mark" viewBox="0 0 28 28" fill="none" aria-hidden="true">
				<rect width="28" height="28" rx="6" fill="currentColor" class="mark-bg" />
				<circle
					cx="14"
					cy="14"
					r="7.4"
					stroke="#F7F5F0"
					stroke-width="1.8"
					stroke-dasharray="33 14"
					stroke-linecap="round"
				/>
				<circle cx="14" cy="6.6" r="2.4" fill="#C14320" />
				<circle cx="20.4" cy="17.7" r="2" fill="#46A6A2" />
				<circle cx="7.6" cy="17.7" r="2" fill="#E0A43B" />
			</svg>
			<div class="brand-text">
				<span class="brand-title">Agentes Autónomos</span>
				<span class="brand-sub">Laboratorio de Arquitectura y Largo Horizonte</span>
			</div>
		</a>

		<nav class="desktop-nav" aria-label="Navegación principal">
			{#each navItems as item (item.href)}
				<a
					href={item.href}
					class={['nav-link', { active: isActive(item.href, page.url.pathname) }]}
					aria-current={isActive(item.href, page.url.pathname) ? 'page' : undefined}
					id={`nav-link-${item.index}`}
				>
					<span class="nav-idx">{item.index}</span>
					<span>{item.label}</span>
				</a>
			{/each}
		</nav>

		<button
			type="button"
			class="mobile-toggle"
			id="mobile-menu-toggle"
			aria-expanded={mobileOpen}
			aria-controls="mobile-drawer"
			onclick={() => (mobileOpen = !mobileOpen)}
		>
			<span>{mobileOpen ? 'Cerrar' : 'Menú'}</span>
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
				{#if mobileOpen}
					<path
						d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
						stroke="currentColor"
						stroke-width="1.6"
						stroke-linecap="round"
					/>
				{:else}
					<path
						d="M2.5 4.5H13.5M2.5 8H13.5M2.5 11.5H13.5"
						stroke="currentColor"
						stroke-width="1.6"
						stroke-linecap="round"
					/>
				{/if}
			</svg>
		</button>
	</div>

	{#if mobileOpen}
		<nav id="mobile-drawer" class="mobile-drawer" aria-label="Navegación móvil">
			<div class="container mobile-drawer-inner">
				{#each navItems as item (item.href)}
					<a
						href={item.href}
						class={['mobile-link', { active: isActive(item.href, page.url.pathname) }]}
						aria-current={isActive(item.href, page.url.pathname) ? 'page' : undefined}
						onclick={() => (mobileOpen = false)}
					>
						<span class="nav-idx">{item.index}</span>
						<span>{item.label}</span>
					</a>
				{/each}
			</div>
		</nav>
	{/if}
</header>

<style>
	.masthead {
		position: sticky;
		top: 0;
		z-index: 50;
		background: hsla(38, 28%, 96%, 0.92);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--rule);
	}

	.masthead-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		min-height: var(--header-h);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.72rem;
		text-decoration: none;
		color: var(--ink);
		flex-shrink: 0;
	}

	.brand-mark {
		width: 30px;
		height: 30px;
		flex-shrink: 0;
	}

	.mark-bg {
		color: var(--ink);
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		line-height: 1.15;
	}

	.brand-title {
		font-family: var(--font-serif);
		font-size: 1.08rem;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: var(--ink);
	}

	.brand-sub {
		font-family: var(--font-mono);
		font-size: 0.67rem;
		color: var(--ink-muted);
		letter-spacing: 0.02em;
	}

	.desktop-nav {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.nav-link {
		display: inline-flex;
		align-items: baseline;
		gap: 0.38rem;
		padding: 0.46rem 0.72rem;
		border-radius: var(--radius-sm);
		text-decoration: none;
		font-size: var(--text-sm);
		font-weight: 500;
		color: var(--ink-secondary);
		white-space: nowrap;
		transition:
			background-color var(--dur-fast) var(--ease-out),
			color var(--dur-fast) var(--ease-out);
	}

	.nav-link:hover {
		background: var(--paper-subtle);
		color: var(--ink);
	}

	.nav-link.active {
		background: var(--surface);
		color: var(--ink);
		box-shadow: inset 0 0 0 1px var(--rule-strong);
	}

	.nav-link.active .nav-idx {
		color: var(--terracotta);
	}

	.nav-idx {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--ink-faint);
	}

	.mobile-toggle {
		display: none;
		align-items: center;
		gap: 0.45rem;
		padding: 0.45rem 0.75rem;
		border-radius: var(--radius-sm);
		border: 1px solid var(--rule-strong);
		background: var(--surface);
		color: var(--ink);
		font-size: var(--text-xs);
		font-weight: 600;
		cursor: pointer;
	}

	.mobile-drawer {
		display: none;
		border-top: 1px solid var(--rule);
		background: var(--surface);
		padding: 0.65rem 0 1rem;
	}

	.mobile-drawer-inner {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.mobile-link {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.65rem 0.85rem;
		border-radius: var(--radius-sm);
		text-decoration: none;
		color: var(--ink-secondary);
		font-weight: 500;
		font-size: var(--text-sm);
	}

	.mobile-link.active {
		background: var(--paper-subtle);
		color: var(--ink);
	}

	.mobile-link.active .nav-idx {
		color: var(--terracotta);
	}

	@media (max-width: 960px) {
		.desktop-nav {
			display: none;
		}
		.mobile-toggle {
			display: inline-flex;
		}
		.mobile-drawer {
			display: block;
		}
	}

	@media (max-width: 480px) {
		.brand-sub {
			display: none;
		}
	}
</style>
