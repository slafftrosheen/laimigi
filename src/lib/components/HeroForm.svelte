<script lang="ts">
	import { enhance } from '$app/forms';
	import { tick } from 'svelte';
	import { getMessages, leagueLabel, locales, localeNames, type Locale } from '#lib/i18n/index';
	import { AGE_BANDS, AVATARS, type ChildProfile } from '#lib/types';
	import Emblem from './Emblem.svelte';
	import Icon from './Icon.svelte';
	let {
		locale,
		hero,
		values
	}: { locale: Locale; hero?: ChildProfile; values?: Record<string, unknown> } = $props();
	let m = $derived(getMessages(locale));
	let busy = $state(false);
	let defaults = $derived({
		nickname: typeof values?.nickname === 'string' ? values.nickname : (hero?.nickname ?? ''),
		ageBand: typeof values?.age_band === 'string' ? values.age_band : (hero?.age_band ?? '4-6'),
		avatar: typeof values?.avatar === 'string' ? values.avatar : (hero?.avatar ?? 'leaf'),
		locale: typeof values?.locale === 'string' ? values.locale : (hero?.locale ?? locale)
	});
</script>

<form
	method="POST"
	action={hero ? '?/updateHero' : '?/createHero'}
	use:enhance={({ formElement }) => {
		busy = true;
		return async ({ update, result }) => {
			try {
				await update({ reset: false });
				if (result.type === 'success') {
					await tick();
					formElement.reset();
				}
			} finally {
				busy = false;
			}
		};
	}}
>
	{#if hero}<input type="hidden" name="hero_id" value={hero.id} />{/if}
	<fieldset class="hero-fields" disabled={busy}>
		<legend class="sr-only">{hero ? m.editHero : m.newHero}</legend>
		<label class="field">
			<span>{m.nickname}</span><input
				name="nickname"
				minlength="2"
				maxlength="32"
				required
				autocomplete="off"
				defaultValue={defaults.nickname}
			/><small>{m.nicknameHint}</small>
		</label>
		<label class="field">
			<span>{m.ageBand}</span><select name="age_band" required>
				{#each AGE_BANDS as band (band)}
					<option value={band} selected={band === defaults.ageBand}>
						{leagueLabel(band, locale)}
					</option>
				{/each}
			</select>
		</label>
		<fieldset class="fieldset">
			<legend>{m.avatar}</legend>
			<div class="avatar-options">
				{#each AVATARS as avatar (avatar)}<label>
						<input
							type="radio"
							name="avatar"
							value={avatar}
							defaultChecked={avatar === defaults.avatar}
						/><Emblem {avatar} size={92} /><span class="name">
							{avatar === 'leaf'
								? m.avatarLeaf
								: avatar === 'compass'
									? m.avatarCompass
									: m.avatarCrystal}
						</span>
					</label>{/each}
			</div>
		</fieldset>
		<label class="field">
			<span>{m.heroLanguage}</span><select name="locale">
				{#each locales as language (language)}<option
						value={language}
						selected={language === defaults.locale}
					>
						{localeNames[language]}
					</option>{/each}
			</select>
		</label>
		{#if hero}<p class="hero-edit-hint">{m.heroEditNote}</p>{/if}
		<button class="btn block" disabled={busy}>
			{busy ? m.saving : hero ? m.saveHero : m.newHero}<Icon
				name={hero ? 'check' : 'plus'}
				size={17}
			/>
		</button>
	</fieldset>
</form>

<style>
	.hero-fields {
		border: 0;
		padding: 0;
		margin: 0;
		min-width: 0;
	}
	.avatar-options {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
	}
	.avatar-options label {
		position: relative;
		border: 1px solid var(--line);
		border-radius: 18px;
		transition:
			background 0.18s,
			box-shadow 0.18s;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 23px 3px 10px;
		background: #fffdf6;
		cursor: pointer;
	}
	.avatar-options label:has(input:checked) {
		background: #e1f6eb;
		border-color: #17756d;
		box-shadow: 0 0 0 1px #17756d;
	}
	.avatar-options label:hover {
		background: #fff0c7;
	}
	.avatar-options label:has(input:focus-visible) {
		outline: 3px solid #cb7427;
		outline-offset: 3px;
	}
	.avatar-options input {
		position: absolute;
		width: 15px;
		height: 15px;
		z-index: 1;
		right: 6px;
		top: 6px;
		margin: 0;
		accent-color: var(--forest);
	}
	.avatar-options .name {
		font-size: 0.78rem;
		color: var(--muted);
		text-align: center;
		overflow-wrap: anywhere;
	}
	.hero-edit-hint {
		font-size: 0.7rem;
		color: var(--muted);
		margin-bottom: 20px;
	}
</style>
