import type { Locale } from './index';
import type { BeaconStation } from '#lib/learning/beacon-story';

interface BeaconCopy {
	title: string;
	intro: string;
	ready: string;
	lit: string;
	parts: string;
	collected: string;
	missing: string;
	light: string;
	replay: string;
	stations: Record<BeaconStation, { item: string; goal: string; visit: string }>;
}

export const beaconCopy: Record<Locale, BeaconCopy> = {
	en: {
		title: 'Light the river beacon',
		intro:
			'The lantern on the Daugava has gone dark. Find three parts in the atlas to help the boats find their way home.',
		ready:
			'All three parts are in place. Step inside the lantern and send its light across the river.',
		lit: 'The light is sweeping across the Daugava again. The boats can follow it home.',
		parts: 'parts',
		collected: 'Part collected',
		missing: 'Part to discover',
		light: 'Light the beacon',
		replay: 'Play the beacon again',
		stations: {
			observatory: {
				item: 'Star chart',
				goal: 'Read the night sky to find the chart that shows where the beacon should shine.',
				visit: 'Visit the observatory'
			},
			workshop: {
				item: 'Waterwheel gear',
				goal: 'Restore the flow of water to earn a gear for the turning lantern.',
				visit: 'Visit the workshop'
			},
			tree: {
				item: 'Counterweight',
				goal: 'Balance the branch to find the weight that holds the beacon lens steady.',
				visit: 'Visit the meeting tree'
			}
		}
	},
	lv: {
		title: 'Iededz upes bāku',
		intro:
			'Daugavas krastā nodzisusi bāka. Atrodi atlantā trīs detaļas, lai laivas atkal redzētu mājupceļu.',
		ready: 'Visas trīs detaļas ir vietā. Ieej bākā un novirzi gaismu pāri upei.',
		lit: 'Bāka atkal izgaismo Daugavu. Tagad laivas var atrast mājupceļu.',
		parts: 'detaļas',
		collected: 'Detaļa iegūta',
		missing: 'Detaļa vēl jāatrod',
		light: 'Iededz bāku',
		replay: 'Spēlēt bākā vēlreiz',
		stations: {
			observatory: {
				item: 'Zvaigžņu karte',
				goal: 'Izpēti zvaigžņotās debesis un iegūsti karti, kas parāda, kurp vērst bākas gaismu.',
				visit: 'Doties uz observatoriju'
			},
			workshop: {
				item: 'Ūdensrata zobrats',
				goal: 'Atjauno ūdens plūsmu un iegūsti zobratu, kas griezīs bākas lukturi.',
				visit: 'Doties uz darbnīcu'
			},
			tree: {
				item: 'Pretsvars',
				goal: 'Līdzsvaro zaru un atrodi atsvaru, kas noturēs bākas lēcu vietā.',
				visit: 'Doties pie Tikšanās koka'
			}
		}
	},
	ru: {
		title: 'Зажги речной маяк',
		intro:
			'На берегу Даугавы погас маяк. Найди в атласе три детали, чтобы лодки снова видели путь домой.',
		ready: 'Все три детали на месте. Войди в маяк и направь свет через реку.',
		lit: 'Свет маяка снова скользит по Даугаве. Теперь лодки найдут дорогу домой.',
		parts: 'детали',
		collected: 'Деталь получена',
		missing: 'Деталь ещё предстоит найти',
		light: 'Зажечь маяк',
		replay: 'Сыграть на маяке ещё раз',
		stations: {
			observatory: {
				item: 'Звёздная карта',
				goal: 'Исследуй звёздное небо и получи карту, которая покажет, куда направить свет маяка.',
				visit: 'К обсерватории'
			},
			workshop: {
				item: 'Шестерня водяного колеса',
				goal: 'Пусти воду по трубам и получи шестерню, которая будет поворачивать фонарь маяка.',
				visit: 'В мастерскую'
			},
			tree: {
				item: 'Противовес',
				goal: 'Уравновесь ветку и найди груз, который удержит линзу маяка на месте.',
				visit: 'К дереву встреч'
			}
		}
	}
};
