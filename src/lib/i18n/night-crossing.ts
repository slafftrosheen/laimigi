import type { Locale } from '#lib/types';

const en = {
	site: 'Night ferry',
	view: 'View crossing',
	sail: 'Board the ferry',
	replay: 'Sail again',
	title: 'The night crossing',
	intro: 'Carry moonflowers down the Daugava to the lighthouse landing.',
	locked: 'The ferry leaves when the beacon shines and the greenhouse blooms.',
	ready: 'The moonflowers are aboard. Plot a course to the light on the far bank.',
	done: 'The moonflowers reached the lighthouse. A fresh river chart is ready for your next trip.',
	returnMap: 'See the ferry on the river',
	arrival: 'Moonflowers delivered',
	log: 'Completed crossings by age',
	shores: 'Before departure',
	beacon: 'Light the beacon',
	garden: 'Wake the moon garden',
	beaconDone: 'Beacon lit',
	gardenDone: 'Moonflowers in bloom'
};

export const nightCrossingText: Record<Locale, typeof en> = {
	en,
	lv: {
		site: 'Nakts prāmis',
		view: 'Apskatīt pārceltuvi',
		sail: 'Kāpt uz prāmja',
		replay: 'Braukt vēlreiz',
		title: 'Nakts pārcēliens',
		intro: 'Aizved mēnesspuķes pa Daugavu līdz piestātnei pie bākas.',
		locked: 'Prāmis dosies ceļā, kad iedegsies bāka un siltumnīcā uzziedēs mēnesspuķes.',
		ready: 'Mēnesspuķes ir uz klāja. Iezīmē ceļu līdz bākas gaismai otrā krastā.',
		done: 'Mēnesspuķes ir nogādātas pie bākas. Nākamajam braucienam jau gaida jauna upes karte.',
		returnMap: 'Apskatīt prāmi upē',
		arrival: 'Mēnesspuķes ir nogādātas',
		log: 'Veiktie pārcēlieni pa vecuma grupām',
		shores: 'Pirms atiešanas',
		beacon: 'Iedegt bāku',
		garden: 'Atmodināt mēnessdārzu',
		beaconDone: 'Bāka ir iedegta',
		gardenDone: 'Mēnesspuķes zied'
	},
	ru: {
		site: 'Ночной паром',
		view: 'Посмотреть переправу',
		sail: 'Подняться на паром',
		replay: 'Отправиться снова',
		title: 'Ночная переправа',
		intro: 'Доставь лунные цветы по Даугаве к пристани у маяка.',
		locked: 'Паром отчалит, когда зажжётся маяк и в теплице расцветут лунные цветы.',
		ready: 'Лунные цветы уже на борту. Проложи курс к огню на дальнем берегу.',
		done: 'Лунные цветы добрались до маяка. Для следующего рейса уже готова новая карта реки.',
		returnMap: 'Посмотреть на паром на реке',
		arrival: 'Лунные цветы доставлены',
		log: 'Завершённые переправы по возрастам',
		shores: 'Перед отплытием',
		beacon: 'Зажечь маяк',
		garden: 'Разбудить лунный сад',
		beaconDone: 'Маяк зажжён',
		gardenDone: 'Лунные цветы расцвели'
	}
};
