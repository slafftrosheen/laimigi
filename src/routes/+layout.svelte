<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { onNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import '../app.css';
	import Icon from '#lib/components/Icon.svelte';
	import { getMessages, locales, localeNames } from '#lib/i18n/index';
	import { page } from '$app/state';
	import { atlasText } from '#lib/i18n/atlas';
	import { clubText, clubLinks } from '#lib/i18n/club';
	import type { LayoutProps } from './$types';
	let { data, children }: LayoutProps = $props();
	let m = $derived(getMessages(data.locale));
	let club = $derived(clubText[data.locale]);
	let clubHome = $derived(page.url.pathname === '/');
	let menuOpen = $state(false);
	let menuReady = $state(false);
	onMount(() => {
		menuReady = true;
	});
	let isGame = $derived(
		Boolean(data.childMode) ||
			page.url.pathname.startsWith('/play/') ||
			page.url.pathname.startsWith('/learn/')
	);
	let scenic = $derived(
		page.url.pathname === '/platform' ||
			page.url.pathname === '/atlas' ||
			page.url.pathname.startsWith('/play/')
	);
	let isStaff = $derived(['teacher', 'admin', 'root_admin'].includes(data.role ?? ''));

	onNavigate((navigation) => {
		const from = navigation.from?.route.id;
		const to = navigation.to?.route.id;
		const enteringAtlas = from === '/platform' && to === '/atlas';
		const leavingAtlas = from === '/atlas' && to === '/platform';
		if (
			(!enteringAtlas && !leavingAtlas) ||
			!document.startViewTransition ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		)
			return;

		return new Promise<void>((advance) => {
			document.startViewTransition(async () => {
				advance();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={asset('brand/play-blocks-mark.png')} /><meta
		name="theme-color"
		content={scenic ? '#122a3a' : '#fff8ec'}
	/>
</svelte:head>
<a class="skip-link" href="#main">{m.skip}</a>
<div class:scenic class:club-home={clubHome} class="masthead">
	<div class="container">
		<header class="site-header">
			<a
				class="brand"
				href={data.childMode
					? resolve('/play/[heroId]', { heroId: data.childMode.heroId })
					: resolve('/')}
				aria-label={data.childMode ? m.worldTitle : m.home}
			>
				<span class="brand-icon">
					<img src={asset('brand/play-blocks-mark.png')} alt="" width="38" height="38" />
				</span><span>
					<strong>{m.brand}</strong><small>Daugavpils · Latvija</small>
				</span>
			</a>
			{#if !isGame}<nav
					id="site-navigation"
					class="nav"
					class:mobile-open={menuOpen}
					aria-label={m.navigation}
				>
					{#if clubHome}
						<a href="#classes" onclick={() => (menuOpen = false)}>{club.programs}</a>
						<a href="#about" onclick={() => (menuOpen = false)}>{club.about}</a>
						<a href="#contact" onclick={() => (menuOpen = false)}>{club.contact}</a>
						<a href={resolve('/platform')} onclick={() => (menuOpen = false)}>{club.platform}</a>
					{:else}
						<a
							href={resolve('/')}
							class:active={page.url.pathname === '/'}
							onclick={() => (menuOpen = false)}
						>
							{m.home}
						</a>
						<a
							href={resolve('/atlas')}
							class:active={page.url.pathname === '/atlas'}
							onclick={() => (menuOpen = false)}
						>
							{atlasText[data.locale].atlas}
						</a>
					{/if}
					{#if !data.user}<a
							class="mobile-login"
							href={resolve('/auth/login')}
							onclick={() => (menuOpen = false)}
						>
							{m.signIn}
						</a>{/if}
					{#if data.user}<a
							href={resolve('/family')}
							class:active={page.url.pathname.startsWith('/family')}
							onclick={() => (menuOpen = false)}
						>
							{m.family}
						</a>{/if}
					{#if !clubHome}<a
							href={resolve('/learn')}
							class:active={page.url.pathname.startsWith('/learn')}
							onclick={() => (menuOpen = false)}
						>
							{m.learn}
						</a>{/if}
					{#if isStaff}<a
							href={resolve('/studio')}
							class:active={page.url.pathname.startsWith('/studio')}
							onclick={() => (menuOpen = false)}
						>
							{m.studio}
						</a>{/if}
					{#if data.role === 'root_admin'}<a
							href={resolve('/admin')}
							class:active={page.url.pathname.startsWith('/admin')}
							onclick={() => (menuOpen = false)}
						>
							{m.admin}
						</a>{/if}
				</nav>{:else}<a class="game-exit text-link" href={resolve('/auth/adult?next=/family')}>
					<Icon name="lock" size={16} />{m.adultArea}
				</a>{/if}
			<div class="header-actions">
				<form action="/locale" method="POST" class="locale-switch" aria-label={m.language}>
					<input
						type="hidden"
						name="next"
						value={page.url.pathname + page.url.search}
					/>{#each locales as locale (locale)}<button
							name="locale"
							value={locale}
							lang={locale}
							aria-label={localeNames[locale]}
							aria-pressed={data.locale === locale}
						>
							{locale.toUpperCase()}
						</button>{/each}
				</form>
				{#if data.user}<form method="POST" action="/auth/logout">
						<button class="btn secondary small" aria-label={m.signOut}>
							<Icon name="logout" size={17} /><span class="auth-link">{m.signOut}</span>
						</button>
					</form>{:else if !data.childMode}<a
						class="btn small auth-link"
						href={resolve('/auth/login')}
					>
						{m.signIn}<Icon name="arrow" size={16} />
					</a>{/if}
				{#if !isGame}<button
						class="mobile-toggle"
						disabled={!menuReady}
						aria-controls="site-navigation"
						aria-label={menuOpen ? m.close : m.menu}
						aria-expanded={menuOpen}
						onclick={() => (menuOpen = !menuOpen)}
					>
						<Icon name={menuOpen ? 'close' : 'menu'} size={23} />
					</button>{/if}
			</div>
		</header>
	</div>
</div>
<main id="main">{@render children()}</main>
<div class="container">
	<footer class="site-footer">
		{#if clubHome}
			<div>
				<strong lang="lv">{clubLinks.legal}</strong>
				<p>
					{club.reg} 50008121431 ·
					<a href="https://info.ur.gov.lv/entities/50008121431">{club.registry}</a>
				</p>
			</div>
		{:else}
			<div>
				<strong>{m.footer}</strong>
				<p>{m.footerNote}</p>
			</div>
			<div class="footer-mark"><Icon name="leaf" size={27} /></div>
		{/if}
		<span>© {new Date().getFullYear()} Laimīgi bērni</span>
	</footer>
</div>

<style>
	.club-home {
		background: var(--play-cream);
		color: var(--play-ink);
		font-family: var(--font-play-body);
	}
	.club-home .nav a {
		color: var(--play-ink);
	}
	.club-home .btn.small {
		background: var(--play-ink);
		color: white;
	}
	.site-footer p a {
		text-decoration: underline;
	}
	.mobile-login {
		display: none;
	}
	.scenic {
		--forest: #f4e5c4;
		--muted: #bacdcf;
		--line: #36505a;
		background: #122a3a;
		color: #fff1d4;
	}
	.scenic .site-header {
		border-bottom: 0;
		min-height: 68px;
		height: auto;
		padding-block: 12px;
	}
	.scenic .nav a:not(.btn) {
		color: #c8d8d4;
	}
	.scenic .nav a.active {
		color: #ffe6ad;
		box-shadow: 0 2px 0 #e5b875;
	}
	.scenic .locale-switch {
		background: #213e4a;
	}
	.scenic .locale-switch button {
		color: #c9d6d2;
		min-height: 30px;
	}
	.scenic .locale-switch button[aria-pressed='true'] {
		background: #ffdf9f;
		color: #173139;
	}
	.scenic .btn.small {
		background: #ffc990;
		color: #18363a;
	}
	.scenic .mobile-toggle,
	.scenic .game-exit {
		color: #f8e6ca;
	}
	@media (max-width: 920px) {
		.mobile-login {
			display: inline-flex;
		}
	}
	@media (max-width: 460px) {
		.scenic .site-header {
			gap: 6px;
		}
		.scenic .site-header:has(.game-exit) .brand strong {
			font-size: 0.95rem;
		}
		.scenic .game-exit {
			margin: 0;
		}
	}

	.game-exit {
		margin-left: auto;
	}
	@media (max-width: 600px) {
		.game-exit {
			font-size: 0.65rem;
			gap: 4px;
		}
	}
</style>
