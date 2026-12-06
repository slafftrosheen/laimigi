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
			<div class="sky-block"></div>
			<img
				class="family-photo"
				src={asset('brand/family-play.webp')}
				alt={t.photo}
				width="700"
				height="1353"
				fetchpriority="high"
			/>
			<div class="little-block"></div>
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
		<img src={asset('brand/club-kit.webp')} alt={t.kit} width="740" height="670" loading="lazy" />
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
		grid-template-columns: 1.18fr 0.82fr;
		gap: 6%;
		align-items: center;
		padding-block: clamp(34px, 6vw, 88px);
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
		font-size: clamp(3.8rem, 7.4vw, 6.6rem);
		line-height: 0.99;
	}
	.welcome h1 span {
		display: block;
	}
	.welcome h1 span + span {
		font-size: 0.55em;
		line-height: 1.18;
		color: #356da3;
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
		background: var(--play-tomato);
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
		min-width: 0;
		height: clamp(340px, 37vw, 490px);
		isolation: isolate;
		margin: 8px 10% 12px 3%;
	}
	.family-photo {
		display: block;
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 51%;
		border-radius: 25% 22% 21% 13%;
	}
	.sky-block,
	.little-block {
		position: absolute;
		border-radius: 24%;
		background: var(--play-sky);
		transform: rotate(7deg);
	}
	.sky-block {
		inset: 8% -8% -3% 9%;
		z-index: -1;
	}
	.little-block {
		width: 22%;
		aspect-ratio: 1;
		background: var(--play-sunflower);
		right: -11%;
		bottom: 2%;
		transform: rotate(-9deg);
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
			grid-template-columns: 1fr 0.75fr;
			gap: 3%;
		}
		.hero-art {
			height: 310px;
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
			font-size: 3.7rem;
			margin-block: 12px 16px;
		}
		.hero-art {
			height: 245px;
			width: 89%;
			margin: 0 6% 8px 2%;
		}
		.family-photo {
			object-position: 50% 37%;
			border-radius: 48px;
		}
		.sky-block {
			inset: 7% -5% -3% 8%;
		}
		.little-block {
			width: 15%;
			right: -6%;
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
