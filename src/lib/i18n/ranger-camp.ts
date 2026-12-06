import type { Locale } from '#lib/types';

const en = {
	title: 'River Ranger Camp',
	intro: 'Join Otter on the Daugava. Pick a field assignment and bring your findings back to camp.',
	roles: { scout: 'Trail Scout', keeper: 'Light Keeper', botanist: 'Field Botanist' },
	quests: { scout: 'Chart the trail', keeper: 'Tend the beacon', botanist: 'Survey the ferns' },
	sites: { scout: 'Signpost', keeper: 'Beacon', botanist: 'Fern bed' },
	clues: {
		scout: 'The trail sign has turned. Which tool will show north?',
		keeper: 'The beacon has gone dark. What can you use to light it?',
		botanist: 'Tiny dots cover the underside of a fern. Which tool makes them look bigger?'
	},
	tools: { compass: 'Compass', lantern: 'Lantern', lens: 'Magnifying glass' },
	ranks: ['New recruit', 'Apprentice', 'Ranger', 'Otter Guide'],
	badges: 'Merit patches',
	rank: 'Camp rank',
	camp: 'Camp',
	path: 'Trail',
	river: 'Water',
	you: 'You',
	walk: 'Follow the trail one square at a time. Tap a neighbouring square or use the arrow keys on the map.',
	go: 'Walk to',
	home: 'Return to camp to collect your patch.',
	pack: 'Field kit',
	retry: 'Try another tool.',
	blocked: 'Follow an adjacent land square.',
	earned: 'Patch earned',
	already: 'Patrol complete',
	again: 'Back to assignments',
	leave: 'Leave patrol',
	progress: 'Field stops',
	step: 'Position',
	master: 'Otter Guide patch'
};
export const rangerText: Record<Locale, typeof en> = {
	en,
	lv: {
		title: 'Upes pētnieku nometne',
		intro:
			'Pievienojies Ūdrim pie Daugavas. Izvēlies uzdevumu un atgriezies nometnē ar saviem atklājumiem.',
		roles: { scout: 'Taku izlūks', keeper: 'Gaismas sargs', botanist: 'Augu pētnieks' },
		quests: { scout: 'Iezīmē taku', keeper: 'Iededz bāku', botanist: 'Izpēti papardes' },
		sites: { scout: 'Ceļrādis', keeper: 'Bāka', botanist: 'Paparžu puduris' },
		clues: {
			scout: 'Vējš pagriezis ceļrādi. Kurš rīks parādīs ziemeļus?',
			keeper: 'Bākas gaisma ir nodzisusi. Ar ko vari to atkal iedegt?',
			botanist: 'Papardes lapas apakšpusē ir sīki punktiņi. Ar ko vari tos apskatīt palielinājumā?'
		},
		tools: { compass: 'Kompass', lantern: 'Lukturis', lens: 'Lupa' },
		ranks: ['Iesācējs', 'Māceklis', 'Pētnieks', 'Ūdra pavadonis'],
		badges: 'Nopelnu zīmes',
		rank: 'Pakāpe nometnē',
		camp: 'Nometne',
		path: 'Taka',
		river: 'Ūdens',
		you: 'Tu',
		walk: 'Ej pa taku vienu lauciņu uz priekšu. Pieskaries blakus lauciņam vai kartē lieto bulttaustiņus.',
		go: 'Dodies uz mērķi',
		home: 'Atgriezies nometnē pēc savas zīmes.',
		pack: 'Pētnieka soma',
		retry: 'Izmēģini citu rīku.',
		blocked: 'Izvēlies blakus esošu sauszemes lauciņu.',
		earned: 'Zīme iegūta',
		already: 'Gājiens pabeigts',
		again: 'Atpakaļ pie uzdevumiem',
		leave: 'Pārtraukt gājienu',
		progress: 'Pieturas',
		step: 'Atrašanās vieta',
		master: 'Ūdra pavadoņa zīme'
	},
	ru: {
		title: 'Лагерь речных следопытов',
		intro: 'Присоединяйся к Выдре на Даугаве. Выбери задание и принеси свои находки в лагерь.',
		roles: { scout: 'Разведчик троп', keeper: 'Смотритель маяка', botanist: 'Полевой ботаник' },
		quests: {
			scout: 'Нанеси тропу на карту',
			keeper: 'Зажги маяк',
			botanist: 'Исследуй папоротники'
		},
		sites: { scout: 'Указатель', keeper: 'Маяк', botanist: 'Заросли папоротника' },
		clues: {
			scout: 'Ветер развернул указатель. Какой прибор покажет север?',
			keeper: 'Маяк погас. Чем можно его зажечь?',
			botanist:
				'Снизу на листе папоротника видны крошечные точки. Какой прибор поможет их увеличить?'
		},
		tools: { compass: 'Компас', lantern: 'Фонарь', lens: 'Лупа' },
		ranks: ['Новичок', 'Ученик', 'Следопыт', 'Проводник Выдры'],
		badges: 'Нашивки',
		rank: 'Звание в лагере',
		camp: 'Лагерь',
		path: 'Тропа',
		river: 'Вода',
		you: 'Ты',
		walk: 'Иди по тропе по одной клетке. Нажми на соседнюю клетку или используй клавиши со стрелками на карте.',
		go: 'Твоя цель',
		home: 'Вернись в лагерь за нашивкой.',
		pack: 'Снаряжение',
		retry: 'Попробуй другой инструмент.',
		blocked: 'Выбери соседнюю клетку на суше.',
		earned: 'Получена нашивка',
		already: 'Маршрут пройден',
		again: 'К заданиям',
		leave: 'Покинуть маршрут',
		progress: 'Остановки',
		step: 'Позиция',
		master: 'Нашивка проводника Выдры'
	}
};
