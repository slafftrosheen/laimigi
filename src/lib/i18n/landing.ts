import type { Locale, LocationKey } from './index';

interface LandingCopy {
	eyebrow: string;
	headline: [string, string];
	intro: string;
	explore: string;
	spin: string;
	nextStop: string;
	beacon: { title: string; premise: string; enter: string };
	destinations: string;
	pick: string;
	tasks: Record<LocationKey, string>;
	families: string;
	familyTitle: string;
	familyBody: string;
}

export const landing: Record<Locale, LandingCopy> = {
	lv: {
		beacon: {
			title: 'Iededz upes bāku',
			premise:
				'Bākas tornī spīd lampa. Iegūsti trīs staciju zīmogus un pagriez spoguļus, lai tās stars spīdētu pāri Daugavai.',
			enter: 'Doties pa bākas taku'
		},
		eyebrow: 'Daugavpils piedzīvojumu atlants',
		headline: ['Mežs ir', 'pamodies.'],
		intro:
			'Aiz priedēm mirdz zvaigžņu tornis, un pie vecā koka gaida kāds atklājums. Izvēlies taku un izmēģini spēkus sešās zinātnes spēlēs!',
		explore: 'Atvērt atlantu',
		spin: 'Pagriezt kompasu',
		nextStop: 'Tava nākamā pietura',
		destinations: 'Atklājumu ceļvedis',
		pick: 'Kurp dosimies vispirms?',
		tasks: {
			school: 'Atrodi ritmu un turpini figūru virkni.',
			observatory: 'Savieno zvaigznes un ieraugi zvaigznāju.',
			workshop: 'Pagriez caurules, lai ūdens varētu plūst.',
			library: 'Parādi vabolei ceļu līdz grāmatai.',
			garden: 'Izaudzē saulespuķi no mazas sēkliņas.',
			tree: 'Izkārto atsvarus tā, lai zars būtu līdzsvarā.'
		},
		families: 'Ģimenēm',
		familyTitle: 'Katram bērnam savs varonis.',
		familyBody:
			'Nodarbības paredzētas 4–12 gadus veciem bērniem. Pieaugušais izveido vienu kontu ģimenei, un katrs bērns izvēlas savu segvārdu un emblēmu. Iesākto nodarbību var turpināt nākamreiz.'
	},
	ru: {
		beacon: {
			title: 'Зажги речной маяк',
			premise:
				'В башне горит лампа. Собери три штампа на станциях, а затем поверни зеркала, чтобы её луч осветил Даугаву.',
			enter: 'Пойти по тропе к маяку'
		},
		eyebrow: 'Атлас приключений Даугавпилса',
		headline: ['Лес', 'проснулся.'],
		intro:
			'За соснами мерцает звёздная башня, а у старого дерева тебя ждёт маленькое открытие. Выбирай тропинку и попробуй шесть научных игр.',
		explore: 'Открыть атлас',
		spin: 'Крутить компас',
		nextStop: 'Твоя следующая остановка',
		destinations: 'Путеводитель',
		pick: 'Куда пойдём сначала?',
		tasks: {
			school: 'Улови ритм и продолжи узор из фигур.',
			observatory: 'Соедини звёзды и отыщи созвездие.',
			workshop: 'Поверни трубы и проложи путь для воды.',
			library: 'Покажи жуку дорогу к книге.',
			garden: 'Вырасти подсолнух из крошечного семечка.',
			tree: 'Расставь грузики, чтобы уравновесить ветку.'
		},
		families: 'Для семьи',
		familyTitle: 'У каждого ребёнка свой герой.',
		familyBody:
			'Занятия рассчитаны на детей от 4 до 12 лет. Взрослый создаёт один аккаунт для семьи, а каждый ребёнок выбирает имя и эмблему героя. К начатому занятию можно вернуться в следующий раз.'
	},
	en: {
		beacon: {
			title: 'Light the river beacon',
			premise:
				'A lamp glows high in the tower. Collect three station stamps, then turn the mirrors to send its beam across the Daugava.',
			enter: 'Follow the beacon trail'
		},
		eyebrow: 'Daugavpils adventure atlas',
		headline: ['The forest', 'is awake.'],
		intro:
			'Beyond the pines, a star tower glows. At the old oak, a branch hangs in the balance. Pick a trail and play your way through six little science adventures.',
		explore: 'Open the atlas',
		spin: 'Spin the compass',
		nextStop: 'Your next stop',
		destinations: 'Field guide',
		pick: 'Where to first?',
		tasks: {
			school: 'Find the rhythm and finish the shape pattern.',
			observatory: 'Connect the stars to trace a constellation.',
			workshop: 'Turn the pipes to let the water through.',
			library: 'Guide a little beetle through the shelves to a book.',
			garden: 'Grow a sunflower from a tiny seed.',
			tree: 'Place the weights to bring a branch into balance.'
		},
		families: 'For families',
		familyTitle: 'A hero for every child.',
		familyBody:
			'The lessons are for ages 4–12. One grown-up creates the family account, and each child chooses a nickname and an emblem. They can pick up an unfinished lesson the next time they visit.'
	}
};
