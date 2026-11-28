import type { QuestId } from '#lib/learning/quests';
import type { Locale, WorldLocation } from '#lib/types';
import { beaconCopy } from './beacon-story';

export const bookLabels = {
	en: { title: 'Quest book', beacon: 'River beacon', 'moon-garden': 'Moon garden' },
	lv: { title: 'Piedzīvojumu grāmata', beacon: 'Upes bāka', 'moon-garden': 'Mēnessdārzs' },
	ru: { title: 'Книга приключений', beacon: 'Речной маяк', 'moon-garden': 'Лунный сад' }
} as const;

const moon = {
	en: {
		title: 'Wake the moon garden',
		intro:
			'Behind the greenhouse glass, the moonflower beds are empty. Gather seeds, find the planting plan and unlock the seed cart.',
		ready:
			'The seed cart is packed. Draw a route through every marked bed and finish at the gate.',
		done: 'The greenhouse is full of moonflowers. Follow their soft glow from the gate to the last bed you planted.',
		parts: 'supplies',
		collected: 'Supply collected',
		missing: 'Supply to discover',
		launch: 'Open the greenhouse',
		replay: 'Plant the moon garden again',
		stations: {
			garden: {
				item: 'Moonflower seeds',
				goal: 'Put the sunflower pictures in order to earn a packet of moonflower seeds for the greenhouse.',
				visit: 'Visit the botanical garden'
			},
			library: {
				item: 'Planting plan',
				goal: 'Guide the beetle to the book with the planting plan inside.',
				visit: 'Visit the library'
			},
			school: {
				item: 'Pattern key',
				goal: 'Finish the shape pattern to unlock the seed cart.',
				visit: 'Visit the House of Knowledge'
			}
		}
	},
	lv: {
		title: 'Atmodini mēnessdārzu',
		intro:
			'Aiz siltumnīcas stikla mēnesspuķu dobes vēl ir tukšas. Savāc sēklas, atrodi stādīšanas plānu un atslēdz sēklu ratiņus.',
		ready:
			'Sēklu ratiņi ir piekrauti. Iezīmē ceļu cauri visām atzīmētajām dobēm un aizved ratiņus līdz vārtiņiem.',
		done: 'Siltumnīcā zied mēnesspuķes. To maigā gaisma pavada tevi no vārtiņiem līdz pēdējai apsētajai dobei.',
		parts: 'atradumi',
		collected: 'Atrasts',
		missing: 'Vēl jāatrod',
		launch: 'Atvērt siltumnīcu',
		replay: 'Apsēt mēnessdārzu vēlreiz',
		stations: {
			garden: {
				item: 'Mēnesspuķu sēklas',
				goal: 'Sakārto saulespuķes attēlus pareizā secībā un iegūsti mēnesspuķu sēklu paciņu siltumnīcai.',
				visit: 'Doties uz botānisko dārzu'
			},
			library: {
				item: 'Stādīšanas plāns',
				goal: 'Aizved vaboli līdz grāmatai, kurā glabājas stādīšanas plāns.',
				visit: 'Doties uz bibliotēku'
			},
			school: {
				item: 'Raksta atslēga',
				goal: 'Pabeidz figūru virkni un atslēdz sēklu ratiņus.',
				visit: 'Doties uz Zinību māju'
			}
		}
	},
	ru: {
		title: 'Разбуди лунный сад',
		intro:
			'За стеклом теплицы пустуют грядки для лунных цветов. Собери семена, найди план посадки и открой тележку для посева.',
		ready:
			'Тележка с семенами готова. Проложи путь через все отмеченные грядки и доведи тележку до калитки.',
		done: 'В теплице распустились лунные цветы. Их нежный свет ведёт от калитки к последней засеянной грядке.',
		parts: 'находки',
		collected: 'В коллекции',
		missing: 'Ещё предстоит найти',
		launch: 'Открыть теплицу',
		replay: 'Засеять лунный сад ещё раз',
		stations: {
			garden: {
				item: 'Семена лунных цветов',
				goal: 'Разложи картинки по порядку роста подсолнуха и получи пакетик семян лунных цветов для теплицы.',
				visit: 'В ботанический сад'
			},
			library: {
				item: 'План посадки',
				goal: 'Проведи жука к книге, в которой спрятан план посадки.',
				visit: 'В библиотеку'
			},
			school: {
				item: 'Ключ с узором',
				goal: 'Продолжи узор из фигур, чтобы открыть тележку с семенами.',
				visit: 'В Дом знаний'
			}
		}
	}
};

export function stationCopy(locale: Locale, station: WorldLocation) {
	return { ...beaconCopy[locale].stations, ...moon[locale].stations }[station];
}

export function questCopy(locale: Locale, id: QuestId) {
	const beacon = beaconCopy[locale];
	const garden = moon[locale];
	const copy =
		id === 'moon-garden' ? garden : { ...beacon, done: beacon.lit, launch: beacon.light };
	return {
		...copy,
		shortName: bookLabels[locale][id],
		stations: { ...beacon.stations, ...garden.stations }
	};
}
