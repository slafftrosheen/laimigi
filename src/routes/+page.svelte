<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { clubLinks, clubText } from '#lib/i18n/club';
	import Icon from '#lib/components/Icon.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	let t = $derived(clubText[data.locale]);
</script>

<svelte:head><title>{t.title}</title><meta name="description" content={t.intro} /></svelte:head>
<div class="club-site">
	<section class="hero container" aria-labelledby="welcome-heading">
		<div class="welcome">
			<p class="place">{t.overline}</p>
			<h1 id="welcome-heading">
				<span lang="lv">Kopā augam</span><span lang="ru">Растём вместе</span>
			</h1>
			<p class="intro">{t.intro}</p>
			<div class="actions">
				<a class="contact-button" href="#contact">
					{t.contactTitle}<Icon name="arrow" size={18} />
				</a><a class="under" href="#classes">{t.programAction}</a>
			</div>
		</div>
		<div class="hero-art">
			<img
				class="club-illustration"
				src={asset('brand/family-play.webp')}
				alt={t.photo}
				width="1100"
				height="1100"
				fetchpriority="high"
			/>
			<a class="portal" href={resolve('/platform')}>
				<Icon name="compass" size={23} />{t.platform}<Icon name="arrow" size={17} />
			</a>
		</div>
	</section>
	<section class="classes" id="classes" aria-labelledby="classes-title">
		<div class="container">
			<div class="section-lead">
				<h2 id="classes-title">{t.programsTitle}</h2>
				<p>{t.programsIntro}</p>
			</div>
			<div class="program-list">
				{#each t.groups as group, i (group[1])}
					<article>
						<div class="mark" data-colour={i}>
							<Icon name={['family', 'sun', 'library', 'leaf'][i]} size={24} />
						</div>
						<div>
							<small>{group[0]}</small>
							<h3>{group[1]}</h3>
							<p>{group[2]}</p>
						</div>
					</article>
				{/each}
			</div>
			<div class="calendar">
				<Icon name="calendar" size={26} />
				<p>{t.calendarText}</p>
				<a
					class="under"
					href="https://www.daugavpils.lv/pilseta/pilsetas-attistiba/projekti/realizacija-esosie-projekti/citi/vesela-un-aktiva-daugavpils/duplicate-of-pasakumu-kalendars"
				>
					{t.calendar}<Icon name="arrow" size={16} />
				</a>
			</div>
		</div>
	</section>
	<section class="about container" id="about" aria-labelledby="about-title">
		<img src={asset('brand/club-kit.webp')} alt={t.kit} width="980" height="654" loading="lazy" />
		<div>
			<h2 id="about-title">{t.aboutTitle}</h2>
			<p>{t.history}</p>
			<p>{t.project}</p>
			<a
				class="under"
				href="https://jaunatne.daugavpils.lv/lv/organizacija/88-biedriba-laimigi-berni-un-vecaki"
			>
				{t.directory}<Icon name="arrow" size={15} />
			</a>
		</div>
	</section>
	<section class="contacts" id="contact" aria-labelledby="contact-title">
		<div class="container contact-grid">
			<div>
				<h2 id="contact-title">{t.contactTitle}</h2>
				<p>{t.contactText}</p>
				<div class="social">
					<a href="https://www.facebook.com/laimigi.berni/">Facebook</a><a
						href="https://www.instagram.com/laimigi_berni/"
					>
						Instagram
					</a>
				</div>
			</div>
			<address>
				<dl>
					<div>
						<dt>{t.email}</dt>
						<dd><a href={'mailto:' + clubLinks.email}>{clubLinks.email}</a></dd>
					</div>
					<div>
						<dt>{t.phone}</dt>
						<dd><a href={'tel:' + clubLinks.phone}>+371 2643 1447</a></dd>
					</div>
					<div>
						<dt>{t.address}</dt>
						<dd>{clubLinks.address}</dd>
					</div>
				</dl>
			</address>
		</div>
	</section>
	<section class="platform container" id="world" aria-labelledby="platform-title">
		<div>
			<small>{t.online}</small>
			<h2 id="platform-title">{t.onlineTitle}</h2>
			<p>{t.onlineText}</p>
		</div>
		<a class="platform-button" href={resolve('/platform')}>
			{t.open}<Icon name="arrow" size={18} />
		</a>
	</section>
</div>

<style>
	.club-site {
		background: var(--play-cream);
		color: var(--play-ink);
		font-family: var(--font-play-body);
		overflow: clip;
	}
	.club-site h1,
	.club-site h2,
	.club-site h3 {
		font-family: var(--font-play-display);
		color: inherit;
		letter-spacing: -0.035em;
	}
	.club-site p {
		margin: 0;
		color: #414b60;
		line-height: 1.6;
	}
	.club-site h2 {
		font-size: clamp(2.15rem, 4vw, 3.5rem);
		line-height: 1.05;
		margin: 0;
	}
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
		gap: 6%;
		align-items: center;
		padding-block: clamp(30px, 4vw, 58px) clamp(44px, 5vw, 76px);
	}
	.welcome .place,
	.club-site small,
	.club-site dt {
		font-size: 0.87rem;
		font-weight: 600;
		color: #50596b;
	}
	.welcome h1 {
		margin: 18px 0 22px;
		font-size: clamp(3.5rem, 6.6vw, 5.9rem);
		line-height: 0.99;
	}
	.welcome h1 span {
		display: block;
	}
	.welcome h1 span + span {
		font-size: 0.55em;
		line-height: 1.18;
		color: #08716b;
		margin-top: 6px;
	}
	.welcome .intro {
		font-size: clamp(1.04rem, 1.7vw, 1.27rem);
		max-width: 39ch;
	}
	.actions,
	.social {
		display: flex;
		align-items: center;
		gap: 24px;
		flex-wrap: wrap;
		margin-top: 28px;
	}
	.contact-button,
	.platform-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 14px;
		background: var(--forest);
		box-shadow: 0 4px #062d3a;
		color: white;
		border-radius: 99px;
		padding: 14px 22px;
		font-family: var(--font-play-display);
		min-height: 48px;
	}
	.under,
	.social a {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		text-decoration: underline;
		text-underline-offset: 4px;
		font-weight: 600;
		min-height: 44px;
	}

	.hero-art {
		position: relative;
		isolation: isolate;
		min-width: 0;
		aspect-ratio: 1.12;
		width: 100%;
		margin-bottom: 10px;
	}
	.hero-art::before {
		content: '';
		position: absolute;
		inset: 2% 1% -2% -2%;
		background: #ffcf61;
		rotate: -4deg;
		border-radius: 33% 19% 23% 22%/33% 23% 27% 20%;
		z-index: -1;
	}
	.club-illustration {
		display: block;
		width: 100%;
		height: 100%;
		position: absolute;
		inset: 0;
		object-fit: cover;
		object-position: 50% 62%;
		border-radius: 33% 19% 23% 22%/33% 23% 27% 20%;
		box-shadow: 0 10px 24px #123b4320;
	}
	.portal {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		position: absolute;
		bottom: -12px;
		right: 9%;
		background: #ffcf61;
		color: #102f3e;
		border: 3px solid #fff9e5;
		box-shadow:
			0 4px 0 #995824,
			0 8px 18px #13283933;
		padding: 12px 19px;
		border-radius: 40px;
		font: 800 1rem/1.3 var(--font-display);
	}
	.portal,
	.contact-button,
	.platform-button {
		transition: translate 0.2s ease;
	}
	.portal:hover,
	.contact-button:hover,
	.platform-button:hover {
		translate: 0 -4px;
	}
	.portal :global(svg:first-child) {
		transition: rotate 0.45s;
	}
	.portal:hover :global(svg:first-child) {
		rotate: 125deg;
	}
	.classes {
		padding-block: clamp(36px, 5vw, 76px);
		background: #fffdf8;
		border-block: 1px solid #e4dccb;
	}
	.section-lead {
		display: grid;
		grid-template-columns: 1fr 1fr;
		align-items: end;
		gap: 8%;
		margin-bottom: 28px;
	}
	.program-list {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 7%;
	}
	.program-list article {
		border-top: 1px solid #dcd5c6;
		padding: 24px 0;
		display: flex;
		align-items: flex-start;
		gap: 16px;
	}
	.mark {
		flex: none;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 14px;
		background: #d7e9f8;
		color: #234969;
	}
	.mark[data-colour='1'],
	.mark[data-colour='3'] {
		background: #fae8bb;
		color: #634912;
	}
	.club-site h3 {
		font-size: 1.48rem;
		line-height: 1.15;
		margin: 4px 0 9px;
	}
	.calendar {
		display: flex;
		align-items: center;
		gap: 18px;
		padding: 20px 22px;
		background: #e7eff4;
		border-radius: 15px;
		margin-top: 10px;
	}
	.calendar :global(svg) {
		flex: none;
	}
	.calendar p {
		flex: 1;
	}
	.calendar a {
		color: #264a6b;
	}
	.about,
	.contact-grid,
	.platform {
		display: grid;
		grid-template-columns: 0.85fr 1.15fr;
		align-items: center;
		gap: 8%;
		padding-block: clamp(40px, 6vw, 82px);
	}
	.about img {
		width: 100%;
		height: auto;
		max-height: 340px;
		object-fit: cover;
		border-radius: 24px;
	}
	.about p,
	.contacts p,
	.platform p {
		margin-top: 14px;
		max-width: 58ch;
	}
	.about a {
		margin-top: 8px;
	}
	.contacts {
		background: #e5eff6;
	}
	.contact-grid {
		align-items: start;
		grid-template-columns: 1fr 1fr;
	}
	.contacts address {
		font-style: normal;
	}
	.contacts dl {
		margin: 0;
	}
	.contacts dl > div {
		border-top: 1px solid #b6c9d6;
		padding: 12px 0;
	}
	.contacts dd {
		margin: 4px 0 0;
		font-size: 1.15rem;
	}
	.contacts dd a {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.platform {
		grid-template-columns: 1fr auto;
		gap: 20px;
	}
	.platform h2 {
		font-size: clamp(1.8rem, 3vw, 2.55rem);
		margin: 6px 0;
	}
	.platform-button {
		background: #253046;
	}
	@media (max-width: 760px) {
		.hero {
			grid-template-columns: 1fr 1fr;
			gap: 3%;
		}
		.hero-art {
			aspect-ratio: 0.95;
		}
		.welcome h1 {
			font-size: clamp(2.7rem, 7vw, 3.5rem);
		}
		.section-lead,
		.contact-grid {
			grid-template-columns: 1fr;
			gap: 18px;
		}
		.calendar {
			flex-wrap: wrap;
		}
		.calendar p {
			flex-basis: 72%;
		}
		.program-list {
			column-gap: 4%;
		}
		.program-list article {
			gap: 10px;
		}
		.platform {
			grid-template-columns: 1fr;
		}
		.platform-button {
			justify-self: start;
		}
	}
	@media (max-width: 540px) {
		.hero {
			grid-template-columns: 1fr;
			gap: 20px;
		}
		.welcome h1 {
			font-size: clamp(2.6rem, 12vw, 3.8rem);
			margin-block: 12px 16px;
		}
		.hero-art {
			aspect-ratio: 1.35;
			width: 97%;
			justify-self: center;
			margin: 8px 0 15px;
		}
		.portal {
			font-size: 0.92rem;
			padding: 9px 13px;
			right: 6%;
		}
		.actions {
			margin-top: 18px;
		}
		.program-list,
		.about {
			grid-template-columns: 1fr;
		}
		.about {
			gap: 22px;
		}
		.about img {
			max-height: 230px;
		}
		.calendar {
			padding: 17px;
		}
		.social {
			margin-top: 16px;
		}
	}
</style>
