import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

// Executes every migration in PostgreSQL. The Auth JWT claims are the only stub;
// no remote service, real account, password or provider key is used.
const db = new PGlite();
const ids = {
	root: '51000000-0000-4000-8000-000000000001',
	parent: '51000000-0000-4000-8000-000000000002',
	other: '51000000-0000-4000-8000-000000000003'
};
const sessions = {
	root: '52000000-0000-4000-8000-000000000001',
	parent: '52000000-0000-4000-8000-000000000002',
	other: '52000000-0000-4000-8000-000000000003',
	freshParent: '52000000-0000-4000-8000-000000000004',
	freshRoot: '52000000-0000-4000-8000-000000000005'
};
const block = '53000000-0000-4000-8000-000000000001';
const content = {
	title: 'Observe a shape',
	description: 'A local policy test lesson.',
	body: '',
	locale: 'ru',
	age_band: '7-9',
	location: 'observatory',
	status: 'published',
	blocks: [{ id: block, type: 'reading', title: 'Observe', body: 'Look at the shape.' }]
};
const rows = async (sql, params = []) => (await db.query(sql, params)).rows;
const scalar = async (sql, params = []) => Object.values((await rows(sql, params))[0])[0];
let passed = 0;
async function test(name, fn) {
	try {
		await fn();
		console.log(`ok ${++passed} - ${name}`);
	} catch (error) {
		console.error(`FAIL - ${name}`);
		throw error;
	}
}
async function asRole(role, user, session, fn, additionalClaims = {}) {
	assert(['authenticated', 'anon', 'service_role'].includes(role));
	await db.exec('begin');
	try {
		await db.exec(`set local role ${role}`);
		await db.query("select set_config('request.jwt.claim.sub',$1,true)", [user || '']);
		await db.query("select set_config('request.jwt.claims',$1,true)", [
			JSON.stringify({ ...additionalClaims, sub: user, session_id: session, role })
		]);
		const result = await fn();
		await db.exec('commit');
		return result;
	} catch (error) {
		await db.exec('rollback');
		throw error;
	}
}
const asUser = (name, fn, session = sessions[name], extra) =>
	asRole('authenticated', ids[name], session, fn, extra);
const denied = (fn, code = '42501') => assert.rejects(fn, (error) => error.code === code);
const mode = (name, session = sessions[name], extra) =>
	asUser(name, () => scalar('select public.get_child_mode()'), session, extra);
const enter = (name, hero, session = sessions[name]) =>
	asUser(name, () => scalar('select public.enter_child_mode($1)', [hero]), session);
const save = (lessonContent = content, session = sessions.root) =>
	asUser(
		'root',
		() => scalar('select public.save_lesson(null,$1::jsonb)', [JSON.stringify(lessonContent)]),
		session
	);
const submit = (name, hero, lesson, session = sessions[name]) =>
	asUser(
		name,
		() => scalar('select public.submit_lesson_block($1,$2,$3,1,null)', [hero, lesson, block]),
		session
	);
const complete = (name, hero, lesson, session = sessions[name]) =>
	asUser(
		name,
		() => scalar('select to_jsonb(public.complete_lesson_revision($1,$2,1))', [hero, lesson]),
		session
	);

try {
	await db.exec(`
		create role anon nologin;
		create role authenticated nologin;
		create role service_role nologin bypassrls;
		create schema auth;
		grant usage on schema public,auth to anon,authenticated,service_role;
		create table auth.users (
			id uuid primary key, email text not null unique, email_confirmed_at timestamptz,
			raw_user_meta_data jsonb not null default '{}'
		);
		create function auth.uid() returns uuid language sql stable as $$
			select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid;
		$$;
		create function auth.jwt() returns jsonb language sql stable as $$
			select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb;
		$$;
	`);
	await test('foundation, learning, child-mode and atlas migrations apply together', async () => {
		const migrations = new URL('../supabase/migrations/', import.meta.url);
		for (const file of (await readdir(migrations))
			.filter((name) => /^\d+_.*\.sql$/.test(name))
			.sort()) {
			await db.exec(await readFile(new URL(file, migrations), 'utf8'));
		}
		assert.equal(
			await scalar("select to_regclass('private.child_session_locks') is not null"),
			true
		);
	});
	for (const [name, id] of Object.entries(ids)) {
		await db.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())', [
			id,
			`${name}@example.test`
		]);
	}
	await asRole('service_role', null, null, () =>
		scalar("select public.bootstrap_root_admin('root@example.test')")
	);
	const parentFamily = await asUser('parent', () => scalar('select id from public.families'));
	async function hero(name, nickname) {
		return asUser(name, () =>
			scalar(
				`
			insert into public.child_profiles(family_id,nickname,age_band,locale)
			select id,$1,'7-9','ru' from public.families returning id`,
				[nickname]
			)
		);
	}
	const active = await hero('parent', 'Comet');
	const sibling = await hero('parent', 'Nova');
	const foreign = await hero('other', 'Orbit');
	const rootHero = await hero('root', 'Spark');
	await test('families can choose all nine companions and unknown avatars are rejected', async () => {
		const change = (avatar) =>
			asUser('parent', () =>
				scalar('update public.child_profiles set avatar=$1 where id=$2 returning avatar', [
					avatar,
					active
				])
			);
		for (const id of [
			'compass',
			'crystal',
			'otter',
			'owl',
			'hare',
			'panda',
			'griffin',
			'hedgehog',
			'leaf'
		])
			assert.equal(await change(id), id);
		await denied(() => change('unknown'), '23514');
	});
	const lesson = await save();
	await save({ ...content, locale: 'en' });
	await save({ ...content, age_band: '4-6' });
	await save({ ...content, status: 'draft' });
	await submit('parent', sibling, lesson);
	await complete('parent', sibling, lesson);

	await test('studio counts respect author scope even for published materials', async () => {
		const coverage = () => rows('select * from public.studio_coverage order by locale, age_band');
		const setRole = (role) =>
			asUser('root', () => rows('select public.set_user_role($1,$2)', [ids.other, role]));
		await denied(() => asRole('anon', null, null, coverage));
		assert.deepEqual(await asUser('parent', coverage), []);
		await setRole('teacher');
		assert.deepEqual(await asUser('other', coverage), []);
		await asUser('other', () =>
			scalar('select public.save_lesson(null,$1::jsonb)', [
				JSON.stringify({ ...content, locale: 'lv', status: 'draft' })
			])
		);
		assert.deepEqual(await asUser('other', coverage), [
			{ locale: 'lv', age_band: '7-9', published: 0, drafts: 1 }
		]);
		await setRole('admin');
		const totals = await asUser('other', coverage);
		assert.deepEqual(totals, await asUser('root', coverage));
		assert.equal(totals.length, 4);
		assert.deepEqual(
			totals.find((row) => row.locale === 'ru' && row.age_band === '7-9'),
			{ locale: 'ru', age_band: '7-9', published: 1, drafts: 1 }
		);
		await setRole('parent');
		assert.deepEqual(await asUser('other', coverage), []);
	});

	await test('a valid adult session has normal family access and no child lock', async () => {
		assert.equal(await mode('parent'), null);
		assert.equal(
			(await asUser('parent', () => rows('select * from public.child_profiles'))).length,
			2
		);
		assert.equal(await asUser('root', () => scalar('select public.is_root_admin()')), true);
	});
	await test('missing and malformed signed session claims fail closed', async () => {
		for (const session of [null, '', 'malformed', '00000000-0000-0000-0000-not-a-session']) {
			await denied(() => mode('root', session));
			assert.equal(
				await asUser('root', () => scalar('select public.current_app_role()'), session),
				null
			);
			for (const table of ['families', 'child_profiles', 'lessons', 'user_roles', 'profiles']) {
				assert.equal(
					(await asUser('root', () => rows(`select * from public.${table}`), session)).length,
					0
				);
			}
		}
	});
	await test('anonymous callers cannot inspect or create locks', async () => {
		for (const sql of [
			'select public.get_child_mode()',
			'select public.enter_child_mode(null)',
			'select public.reserve_adult_reauth()'
		]) {
			await denied(() => asRole('anon', null, null, () => rows(sql)));
		}
	});
	await test('entering a foreign hero or null hero does not create a lock', async () => {
		await denied(() => enter('parent', foreign));
		await denied(() => enter('parent', null), '22023');
		assert.equal(await mode('parent'), null);
	});
	await test('enter installs a durable lock and repeats only for that same hero', async () => {
		assert.deepEqual(await enter('parent', active), { hero_id: active });
		assert.deepEqual(await enter('parent', active), { hero_id: active });
		await denied(() => enter('parent', sibling));
		await denied(() => enter('parent', null), '22023');
		assert.deepEqual(await mode('parent'), { hero_id: active });
		assert.equal(await scalar('select count(*)::int from private.child_session_locks'), 1);
	});
	await test('token refresh and editable user metadata cannot undo the same session lock', async () => {
		assert.deepEqual(
			await mode('parent', sessions.parent, {
				iat: 2000000000,
				exp: 2000003600,
				user_metadata: { child_mode: false, role: 'root_admin' }
			}),
			{ hero_id: active }
		);
		assert.equal(await asUser('parent', () => scalar('select public.current_app_role()')), null);
	});
	await test('a newly authenticated session is adult while the old session stays locked', async () => {
		assert.equal(await mode('parent', sessions.freshParent), null);
		assert.equal(
			(
				await asUser(
					'parent',
					() => rows('select * from public.child_profiles'),
					sessions.freshParent
				)
			).length,
			2
		);
		assert.deepEqual(await mode('parent'), { hero_id: active });
	});
	await test('locked direct database reads expose only the active hero and matching curriculum', async () => {
		for (const table of ['profiles', 'families', 'user_roles', 'ai_provider_settings']) {
			assert.equal((await asUser('parent', () => rows(`select * from public.${table}`))).length, 0);
		}
		assert.deepEqual(await asUser('parent', () => rows('select id from public.child_profiles')), [
			{ id: active }
		]);
		assert.deepEqual(await asUser('parent', () => rows('select id from public.lessons')), [
			{ id: lesson }
		]);
	});
	await test('locked sessions cannot edit adult records or mutate child profiles', async () => {
		for (const sql of [
			"update public.profiles set display_name='changed' returning id",
			"update public.families set name='changed' returning id",
			"update public.child_profiles set nickname='changed' returning id",
			'delete from public.child_profiles returning id'
		])
			assert.equal((await asUser('parent', () => rows(sql))).length, 0);
		await denied(() =>
			asUser('parent', () =>
				rows(
					`
			insert into public.child_profiles(family_id,nickname,age_band,locale)
			values($1,'New hero','7-9','ru')`,
					[parentFamily]
				)
			)
		);
		assert.equal(
			await scalar('select nickname from public.child_profiles where id=$1', [active]),
			'Comet'
		);
	});
	await test('sibling progress and rewards stay hidden and sibling learning calls are forbidden', async () => {
		for (const table of ['lesson_progress', 'lesson_block_progress', 'hero_rewards']) {
			assert.equal((await asUser('parent', () => rows(`select * from public.${table}`))).length, 0);
		}
		await denied(() => submit('parent', sibling, lesson));
		await denied(() => complete('parent', sibling, lesson));
		await denied(() => submit('parent', foreign, lesson));
	});
	await test('the active hero can complete ordered learning and earn exactly one reward', async () => {
		assert.equal((await submit('parent', active, lesson)).completed, true);
		assert.equal((await complete('parent', active, lesson)).status, 'completed');
		await complete('parent', active, lesson);
		for (const table of ['lesson_progress', 'lesson_block_progress', 'hero_rewards']) {
			assert.deepEqual(
				await asUser('parent', () => rows(`select child_profile_id from public.${table}`)),
				[{ child_profile_id: active }]
			);
		}
		assert.equal(
			await asUser('parent', () => scalar('select sum(xp)::int from public.hero_rewards')),
			25
		);
	});
	const labBlock = '53000000-0000-4000-8000-000000000002';
	const labContent = {
		...content,
		blocks: [
			...content.blocks,
			{ id: labBlock, type: 'reflection', prompt: 'Compare two shadows.', unit: 'cm' }
		]
	};
	const lab = await save(labContent);
	const draftLab = await save({ ...labContent, status: 'draft' });
	const readings = [0, 3.25, null, 5, 6, null];
	const measure = (
		hero = active,
		values = readings,
		revision = 0,
		finish = false,
		version = 1,
		lessonId = lab,
		step = labBlock
	) =>
		asUser('parent', () =>
			scalar('select public.save_measurements($1,$2,$3,$4,$5::jsonb,$6,$7)', [
				hero,
				lessonId,
				step,
				version,
				JSON.stringify(values),
				revision,
				finish
			])
		);
	await test('measurement steps require valid units, an eligible hero, the current revision and prior steps', async () => {
		await denied(
			() => save({ ...labContent, blocks: [{ ...labContent.blocks[1], unit: 'secret' }] }),
			'22023'
		);
		await denied(() => measure(sibling));
		await denied(() => measure(foreign));
		await denied(() => measure(), '22023');
		await denied(() => measure(active, readings, 0, false, 2), '22023');
		await denied(() => measure(active, readings, 0, false, 1, lab, block), '22023');
		await denied(() => measure(active, readings, 0, false, 1, draftLab), '22023');
		await submit('parent', active, lab);
		for (const invalid of [
			[1, 2],
			[-1, ...readings.slice(1)],
			[10000, ...readings.slice(1)],
			['3', ...readings.slice(1)],
			[0.0001, ...readings.slice(1)]
		]) {
			await denied(() => measure(active, invalid), '22023');
		}
	});
	const readLab = (name) =>
		asUser(name, () => rows('select readings, revision from public.lesson_measurements'));
	await test('partial readings round-trip only for the owning family and never advance the step', async () => {
		assert.deepEqual(await measure(), { revision: 1 });
		assert.deepEqual(await readLab('parent'), [{ readings, revision: 1 }]);
		assert.deepEqual(await readLab('other'), []);
		assert.deepEqual(await readLab('root'), []);
		await denied(() => asUser('parent', () => rows('delete from public.lesson_measurements')));
		await denied(() => complete('parent', active, lab), '22023');
		await denied(() => measure(), '22023');
	});
	await test('confirming measurements advances progress atomically and edits preserve completion', async () => {
		const result = await measure(active, readings, 1, true);
		assert.equal(result.completed_count, 2);
		assert.equal(result.revision, 2);
		await complete('parent', active, lab);
		await measure(active, [null, null, null, null, null, null], 2);
		assert.equal(
			await scalar('select status from public.lesson_progress where lesson_id=$1', [lab]),
			'completed'
		);
		assert.equal(
			await scalar('select count(*)::int from public.hero_rewards where lesson_id=$1', [lab]),
			1
		);
	});
	await test('unit changes invalidate old readings and stale saves', async () => {
		const stamp = await scalar('select updated_at::text from public.lessons where id=$1', [lab]);
		const revised = {
			...labContent,
			blocks: [content.blocks[0], { ...labContent.blocks[1], unit: 'count' }]
		};
		await asUser('root', () =>
			scalar('select public.save_lesson($1,$2::jsonb,$3)', [lab, JSON.stringify(revised), stamp])
		);
		assert.deepEqual(await readLab('parent'), []);
		await denied(() => measure(active, readings, 3), '22023');
		await db.query('delete from public.lessons where id in ($1,$2)', [lab, draftLab]);
		assert.equal(await scalar('select count(*)::int from public.lesson_measurements'), 0);
	});
	await test('chart settings survive a save and reject malformed fields', async () => {
		const step = { ...labContent.blocks[1], chart: 'gap', labelA: 'Minējums', labelB: 'Mērījums' };
		const create = (changes) => save({ ...labContent, blocks: [{ ...step, ...changes }] });
		for (const bad of [
			{ chart: 'line' },
			{ labelA: 'x'.repeat(41) },
			{ labelB: null },
			{ labelA: {} },
			{ chart: 7 }
		])
			await denied(() => create(bad), '22023');
		const id = await create({});
		assert.deepEqual(
			await scalar('select blocks -> 0 from public.lessons where id=$1', [id]),
			step
		);
		await db.query('delete from public.lessons where id=$1', [id]);
	});
	await test('spinner histories enforce sector, sample size, ownership and optimistic revision', async () => {
		const create = (values) =>
			save({
				...labContent,
				blocks: [
					{ ...labContent.blocks[1], unit: 'spinner', spins: 4, sunsA: 0, sunsB: 8, ...values }
				]
			});
		for (const bad of [
			{ spins: 9 },
			{ spins: '4' },
			{ sunsA: -1 },
			{ sunsB: 9 },
			{ sunsA: 2.5 },
			{ sunsB: null }
		])
			await denied(() => create(bad), '22023');
		const id = await create({});
		const record = (value, revision = 0, finish = false) =>
			measure(active, [value, null, null, 's7620', null, null], revision, finish, 1, id);
		for (const bad of ['s', 's8', 's12345', '0123', 1, true, {}])
			await denied(() => record(bad), '22023');
		assert.deepEqual(await record('s0'), { revision: 1 });
		assert.deepEqual(await readLab('parent'), [
			{ readings: ['s0', null, null, 's7620', null, null], revision: 1 }
		]);
		assert.deepEqual(await readLab('other'), []);
		await denied(() => record('s1234'), '22023');
		assert.equal((await record('s0000', 1, true)).completed_count, 1);
		await db.query('delete from public.lessons where id=$1', [id]);
	});
	await test('balances preserve both factors, enforce the authored reach and reject stale edits', async () => {
		const create = (reach) =>
			save({ ...labContent, blocks: [{ ...labContent.blocks[1], unit: 'balance', reach }] });
		for (const invalid of [1, 6, '3', 3.5, null]) await denied(() => create(invalid), '22023');
		const id = await create(3);
		const valid = ['2x3', '0x1', null, '3x2', '1x1', null];
		const record = (values, revision = 0, finish = false) =>
			measure(active, values, revision, finish, 1, id);
		for (const bad of ['6x4', '0x0', '7x1', '1x2x3', 2, {}, true, ''])
			await denied(() => record([bad, ...valid.slice(1)]), '22023');
		assert.deepEqual(await record(valid), { revision: 1 });
		assert.deepEqual(await readLab('parent'), [{ readings: valid, revision: 1 }]);
		assert.deepEqual(await readLab('other'), []);
		await denied(() => record(valid), '22023');
		assert.equal((await record(valid, 1, true)).completed_count, 1);
		await db.query('delete from public.lessons where id=$1', [id]);
	});
	await test('grid lessons preserve each design, reject mixed payloads and isolate hero and revision', async () => {
		const mask = '111000'.repeat(4) + '000000'.repeat(2);
		for (const unit of ['tiles', 'fence']) {
			const grid = await save({ ...labContent, blocks: [{ ...labContent.blocks[1], unit }] });
			const valid = [mask, mask, mask, mask, mask, mask];
			const record = (values, revision = 0, hero = active, finish = false) =>
				measure(hero, values, revision, finish, 1, grid);
			await denied(() => record(valid, 0, sibling));
			for (const bad of [12, mask.slice(1), mask + '0', 'x'.repeat(36), ['0'], true]) {
				await denied(() => record([bad, ...valid.slice(1)]), '22023');
			}
			assert.deepEqual(await record(valid), { revision: 1 });
			assert.deepEqual(await readLab('parent'), [{ readings: valid, revision: 1 }]);
			assert.deepEqual(await readLab('other'), []);
			await denied(() => record(valid), '22023');
			const changed = [null, mask, null, mask, null, mask];
			const confirmation = await record(changed, 1, active, true);
			assert.equal(confirmation.completed_count, 1);
			assert.deepEqual(await readLab('parent'), [{ readings: changed, revision: 2 }]);
			await db.query('delete from public.lessons where id=$1', [grid]);
		}
	});
	await test('locking a root administrator removes root and staff privileges too', async () => {
		assert.deepEqual(await enter('root', rootHero), { hero_id: rootHero });
		assert.deepEqual(await asUser('root', () => rows('select * from public.studio_coverage')), []);
		assert.equal(await asUser('root', () => scalar('select public.current_app_role()')), null);
		assert.equal(await asUser('root', () => scalar('select public.is_staff()')), false);
		assert.equal(await asUser('root', () => scalar('select public.is_root_admin()')), false);
		assert.deepEqual(await asUser('root', () => rows('select id from public.lessons')), [
			{ id: lesson }
		]);
		assert.equal(
			(await asUser('root', () => rows('select * from public.ai_provider_settings'))).length,
			0
		);
	});
	await test('a locked root cannot author, inspect answer keys, assign roles or configure AI', async () => {
		await denied(() => save());
		await denied(() =>
			asUser('root', () => rows('select public.get_lesson_blocks_for_editor($1)', [lesson]))
		);
		await denied(() =>
			asUser('root', () => rows('select public.get_lesson_editor_snapshot($1)', [lesson]))
		);
		await denied(() =>
			asUser('root', () => rows("select public.set_user_role($1,'root_admin')", [ids.parent]))
		);
		await denied(() =>
			asUser('root', () =>
				rows("select public.configure_ai_provider('openai','fixture',false,256,10)")
			)
		);
		assert.equal(
			(await asUser('root', () => rows("update public.lessons set status='draft' returning id")))
				.length,
			0
		);
		assert.equal(
			(await asUser('root', () => rows('delete from public.lessons returning id'))).length,
			0
		);
	});
	await test('the locked root can still learn with its own active hero', async () => {
		assert.equal((await submit('root', rootHero, lesson)).completed, true);
		assert.equal((await complete('root', rootHero, lesson)).status, 'completed');
		assert.deepEqual(
			await asUser('root', () => rows('select child_profile_id from public.hero_rewards')),
			[{ child_profile_id: rootHero }]
		);
		await denied(() => submit('root', active, lesson));
	});
	await test('only a new root session restores administration and the original remains locked', async () => {
		assert.equal(
			await asUser('root', () => scalar('select public.is_root_admin()'), sessions.freshRoot),
			true
		);
		assert.equal(
			(await asUser('root', () => rows('select id from public.lessons'), sessions.freshRoot))
				.length,
			5
		);
		assert.deepEqual(await mode('root'), { hero_id: rootHero });
	});
	await test('the database limits adult password attempts per locked session', async () => {
		for (let i = 0; i < 5; i++)
			await asUser('parent', () => rows('select public.reserve_adult_reauth()'));
		await denied(
			() => asUser('parent', () => rows('select public.reserve_adult_reauth()')),
			'P0001'
		);
		await enter('parent', active);
		await denied(
			() => asUser('parent', () => rows('select public.reserve_adult_reauth()')),
			'P0001'
		);
		await denied(() =>
			asUser('parent', () => rows('select public.reserve_adult_reauth()'), sessions.freshParent)
		);
		await db.query(
			"update private.child_session_locks set reauth_window_started_at=now()-interval '16 minutes' where user_id=$1",
			[ids.parent]
		);
		await asUser('parent', () => rows('select public.reserve_adult_reauth()'));
		assert.equal(
			await scalar('select reauth_attempts from private.child_session_locks where user_id=$1', [
				ids.parent
			]),
			1
		);
	});
	await test('browser roles cannot read, modify or delete private lock rows', async () => {
		for (const name of ['parent', 'root']) {
			for (const sql of [
				'select * from private.child_session_locks',
				'delete from private.child_session_locks',
				'update private.child_session_locks set reauth_attempts=0'
			])
				await denied(() => asUser(name, () => rows(sql)));
		}
		assert.equal(await scalar("select to_regprocedure('public.exit_child_mode()') is null"), true);
		assert.equal(
			await scalar("select to_regprocedure('public.unlock_child_mode()') is null"),
			true
		);
	});
	await test('atlas marks are append-only and scoped to the active hero and family', async () => {
		const write = (name, heroId, mark, session) =>
			asUser(
				name,
				() =>
					rows(
						'insert into public.atlas_marks(child_profile_id, mark) values($1,$2) on conflict do nothing returning mark',
						[heroId, mark]
					),
				session
			);
		const list = (name, session) =>
			asUser(
				name,
				() => rows('select child_profile_id, mark from public.atlas_marks order by mark'),
				session
			);
		await denied(() => write('parent', active, 'field-journal/observatory', sessions.freshParent));
		assert.deepEqual(await write('parent', active, 'field-journal/observatory', sessions.parent), [
			{ mark: 'field-journal/observatory' }
		]);
		assert.deepEqual(
			await write('parent', active, 'field-journal/observatory', sessions.parent),
			[]
		);
		await denied(() => write('parent', sibling, 'moon-garden/bloomed', sessions.parent));
		await denied(() => write('parent', foreign, 'moon-garden/bloomed', sessions.parent));
		assert.deepEqual(await write('parent', active, 'river-archive/7-9', sessions.parent), [
			{ mark: 'river-archive/7-9' }
		]);
		await denied(() => write('parent', active, 'river-archive/13-15', sessions.parent), '23514');
		assert.deepEqual(await write('parent', active, 'ranger-camp/7-9/scout', sessions.parent), [
			{ mark: 'ranger-camp/7-9/scout' }
		]);
		await denied(() => write('parent', active, 'ranger-camp/7-9/wizard', sessions.parent), '23514');
		assert.deepEqual(await write('parent', active, 'mail-run/7-9/reed-precise', sessions.parent), [
			{ mark: 'mail-run/7-9/reed-precise' }
		]);
		await denied(() => write('parent', active, 'mail-run/7-9/ghost', sessions.parent), '23514');
		for (const mark of ['mail-run/7-9/orchard', 'mail-run/7-9/stars-precise']) {
			assert.deepEqual(await write('parent', active, mark, sessions.parent), [{ mark }]);
		}

		await denied(() => write('parent', active, 'signal-workshop/13-15', sessions.parent), '23514');
		assert.deepEqual(await write('parent', active, 'river-survey/7-9/2', sessions.parent), [
			{ mark: 'river-survey/7-9/2' }
		]);
		await denied(() => write('parent', sibling, 'river-survey/7-9/2', sessions.parent));
		await denied(() => write('parent', active, 'river-survey/7-9/3', sessions.parent), '23514');
		await denied(() => write('parent', active, 'river-survey/1-3/0', sessions.parent), '23514');
		await write('parent', active, 'firefly-pond/7-9/flight', sessions.parent);
		await write('parent', active, 'sky-harbour/7-9/lift/0', sessions.parent);
		await write('parent', active, 'sky-harbour/7-9/gears/2', sessions.parent);
		await denied(() => write('parent', sibling, 'sky-harbour/7-9/lift/0', sessions.parent));
		await denied(
			() => write('parent', active, 'sky-harbour/7-9/gears/3', sessions.parent),
			'23514'
		);
		await write('parent', active, 'firefly-pond/7-9/lanterns', sessions.parent);
		await denied(() => write('parent', sibling, 'firefly-pond/7-9/flight', sessions.parent));
		await denied(() => write('parent', active, 'firefly-pond/7-9/other', sessions.parent), '23514');
		await denied(() =>
			asUser('parent', () => rows('delete from public.atlas_marks'), sessions.parent)
		);
		assert.deepEqual(await list('parent', sessions.parent), [
			{ child_profile_id: active, mark: 'field-journal/observatory' },
			{ child_profile_id: active, mark: 'firefly-pond/7-9/flight' },
			{ child_profile_id: active, mark: 'firefly-pond/7-9/lanterns' },
			{ child_profile_id: active, mark: 'mail-run/7-9/orchard' },
			{ child_profile_id: active, mark: 'mail-run/7-9/reed-precise' },
			{ child_profile_id: active, mark: 'mail-run/7-9/stars-precise' },
			{ child_profile_id: active, mark: 'ranger-camp/7-9/scout' },
			{ child_profile_id: active, mark: 'river-archive/7-9' },
			{ child_profile_id: active, mark: 'river-survey/7-9/2' },
			{ child_profile_id: active, mark: 'sky-harbour/7-9/gears/2' },
			{ child_profile_id: active, mark: 'sky-harbour/7-9/lift/0' }
		]);
		assert.deepEqual(
			await list('parent', sessions.freshParent),
			await list('parent', sessions.parent)
		);
		assert.deepEqual(await list('other'), []);
		assert.deepEqual(await list('root'), []);
	});
	await test('deleting the active hero never unlocks an already-issued session', async () => {
		await asUser(
			'parent',
			() => rows('delete from public.child_profiles where id=$1', [active]),
			sessions.freshParent
		);
		assert.deepEqual(await mode('parent'), { hero_id: active });
		assert.equal(await asUser('parent', () => scalar('select public.current_app_role()')), null);
		assert.equal(
			(await asUser('parent', () => rows('select * from public.child_profiles'))).length,
			0
		);
		assert.equal((await asUser('parent', () => rows('select * from public.lessons'))).length, 0);
		await denied(() => enter('parent', sibling));
		await denied(() => submit('parent', active, lesson));
		assert.deepEqual(
			await asUser(
				'parent',
				() => rows('select mark from public.atlas_marks'),
				sessions.freshParent
			),
			[]
		);
	});
	await test('lock records and audits contain no passwords, access tokens or refresh tokens', async () => {
		const columns = await rows(
			"select column_name from information_schema.columns where table_schema='private' and table_name='child_session_locks'"
		);
		assert.deepEqual(
			columns.map((row) => row.column_name).sort(),
			[
				'user_id',
				'session_id',
				'child_profile_id',
				'created_at',
				'reauth_window_started_at',
				'reauth_attempts'
			].sort()
		);
		const audit = await rows(
			"select details from private.audit_log where action='session.child_mode_entered'"
		);
		assert.equal(audit.length, 2);
		for (const entry of audit) assert.deepEqual(Object.keys(entry.details), ['hero_id']);
	});
	console.log(`\n${passed} child-mode SQL tests passed.`);
} finally {
	await db.close();
}
