import type { Locale } from '#lib/types';

export const clubLinks = {
	email: 'laimigiberni@inbox.lv',
	phone: '+37126431447',
	address: 'Cietokšņa iela 42A, Daugavpils',
	legal: 'Vecāku pieredzes apmaiņas klubs “Laimīgi bērni un vecāki”'
};
const en = {
	programs: 'Classes',
	about: 'About the club',
	contact: 'Contact',
	platform: 'Learning platform',
	title: 'Laimīgi bērni · Parents’ club in Daugavpils',
	intro:
		'A place for families in Daugavpils to share the wait for a baby, the first year of parenthood and the discoveries of growing children.',

	programAction: 'Explore classes',
	overline: 'Daugavpils, Latvia · Since 2007',
	programsTitle: 'Learning together, at every stage',
	programsIntro:
		'Ask the club which group fits your family, which language it meets in and when the next session takes place.',
	groups: [
		[
			'For expectant parents',
			'Antenatal school',
			'Meet other parents-to-be and discuss birth, the first days at home and everyday baby care with visiting specialists.'
		],
		[
			'For families with babies',
			'Baby school',
			'Parent and child explore together through play. The club also lists breastfeeding consultations for parents with questions about feeding.'
		],
		[
			'For preschoolers',
			'Reading and creative workshops',
			'Children explore letters and sounds through the Zaitsev method. Creative workshops give them room to make things with their hands.'
		],
		[
			'For parents and carers',
			'Parent gatherings',
			'Talks, family celebrations and shared activities offer time to exchange experiences, from settling into nursery to supporting a growing child.'
		]
	],
	calendar: 'City class calendar',
	calendarText:
		'Daugavpils lists parent-school sessions at Saules iela 24. Check the calendar for the venue, time and enrolment details of the session you want.',
	aboutTitle: 'A club built by parents',
	history:
		'Families in Daugavpils registered the association in November 2007. Its work brings parents together to share practical knowledge, meet educators and specialists, and keep family traditions alive.',
	project:
		'The club has offered antenatal classes since 2008. Its recent work includes the city’s New Parents’ School programme.',
	directory: 'City directory',
	registry: 'Association register',
	reg: 'Registration number',
	online: 'For ages 4–12',
	onlineTitle: 'Explore the learning platform',
	onlineText:
		'Try the discovery atlas as a guest. With a family account, each child can choose a hero and keep the badges earned on their adventures.',
	open: 'Enter the learning platform',
	contactTitle: 'Get in touch',
	contactText:
		'For classes, registration or a first visit, email the club or call. Mention the activity and your child’s age, if relevant.',
	address: 'Club address',
	phone: 'Parent-school enquiries',
	email: 'Email',

	photo: 'A fox, a cat and a dragon explore a map by the river.',
	kit: 'Two children and an adult build a wooden sailboat together.'
};
export const clubText: Record<Locale, typeof en> = {
	en,
	lv: {
		programs: 'Nodarbības',
		about: 'Par klubu',
		contact: 'Kontakti',
		platform: 'Mācību platforma',
		title: 'Laimīgi bērni · Vecāku klubs Daugavpilī',
		intro:
			'Vieta, kur Daugavpils ģimenes satiekas, gaidot mazuli, iepazīstot vecāku ikdienu un kopā ar bērniem atklājot pasauli.',

		programAction: 'Iepazīt nodarbības',
		overline: 'Daugavpils, Latvija · Kopš 2007. gada',
		programsTitle: 'Kopā mācāmies dažādos vecumos',
		programsIntro:
			'Jautājiet klubam, kura grupa būtu piemērota jūsu ģimenei, kādā valodā notiek nodarbība un kad paredzēta nākamā tikšanās.',
		groups: [
			[
				'Topošajiem vecākiem',
				'Māmiņu skola',
				'Iepazīstieties ar citām ģimenēm, kuras gaida mazuli. Kopā ar pieaicinātiem speciālistiem pārrunājiet dzemdības, pirmās dienas mājās un mazuļa ikdienas aprūpi.'
			],
			[
				'Ģimenēm ar mazuļiem',
				'Bebīšu skola',
				'Mazulis iepazīst pasauli rotaļās kopā ar vecākiem. Par zīdīšanu klubā iespējams jautāt arī konsultantam.'
			],
			[
				'Pirmsskolas vecuma bērniem',
				'Lasīšana un radošās darbnīcas',
				'Bērni iepazīst burtus un skaņas ar Zaiceva metodi. Radošajās darbnīcās viņi izmēģina materiālus un darina paši savus darbus.'
			],
			[
				'Vecākiem un aprūpētājiem',
				'Vecāku tikšanās',
				'Lekcijas, ģimeņu svētki un kopīgas nodarbes dod iespēju apmainīties pieredzē gan par bērnudārza gaitu sākumu, gan par bērna augšanu.'
			]
		],
		calendar: 'Pilsētas nodarbību kalendārs',
		calendarText:
			'Pašvaldības kalendārā vecāku skolas nodarbības norādītas Saules ielā 24. Tajā atradīsiet izvēlētās nodarbības vietu, laiku un pieteikšanās informāciju.',
		aboutTitle: 'Vecāku veidots klubs',
		history:
			'Daugavpils ģimenes biedrību reģistrēja 2007. gada novembrī. Klubā vecāki dalās praktiskās zināšanās, satiekas ar pedagogiem un citiem speciālistiem un kopj ģimenes tradīcijas.',
		project:
			'Nodarbības topošajiem vecākiem klubs rīko kopš 2008. gada. Pie tā jaunākajiem darbiem pieder arī pašvaldības programma “Jauno vecāku skola”.',
		directory: 'Pašvaldības katalogs',
		registry: 'Uzņēmumu reģistrs',
		reg: 'Reģistrācijas numurs',
		online: 'Bērniem no 4 līdz 12 gadiem',
		onlineTitle: 'Iepazīsti mācību platformu',
		onlineText:
			'Atklājumu atlantu var izmēģināt kā viesis. Ģimenes kontā katrs bērns var izvēlēties savu varoni un saglabāt piedzīvojumos nopelnītās zīmes.',
		open: 'Atvērt mācību platformu',
		contactTitle: 'Sazinieties ar mums',
		contactText:
			'Par nodarbībām, pieteikšanos vai pirmo apmeklējumu rakstiet klubam vai zvaniet. Norādiet interesējošo nodarbību un, ja nepieciešams, bērna vecumu.',
		address: 'Kluba adrese',
		phone: 'Par vecāku skolu',
		email: 'E-pasts',

		photo: 'Lapsa, kaķis un pūķītis pie upes pēta karti.',
		kit: 'Divi bērni kopā ar pieaugušo būvē koka buru laivu.'
	},
	ru: {
		programs: 'Занятия',
		about: 'О клубе',
		contact: 'Контакты',
		platform: 'Учебная платформа',
		title: 'Laimīgi bērni · Клуб родителей в Даугавпилсе',
		intro:
			'Место встречи семей Даугавпилса, где можно вместе ждать рождения малыша, осваиваться в роли родителей и открывать мир вместе с детьми.',

		programAction: 'Посмотреть занятия',
		overline: 'Даугавпилс, Латвия · С 2007 года',
		programsTitle: 'Учимся вместе в любом возрасте',
		programsIntro:
			'Спросите в клубе, какая группа подойдёт вашей семье, на каком языке проходит занятие и когда будет следующая встреча.',
		groups: [
			[
				'Будущим родителям',
				'Школа мам',
				'Знакомьтесь с другими семьями, которые ждут ребёнка. Обсудите с приглашёнными специалистами роды, первые дни дома и повседневный уход за малышом.'
			],
			[
				'Семьям с малышами',
				'Школа малышей',
				'Малыш исследует мир в игре вместе с родителями. В клубе также можно задать вопросы консультанту по грудному вскармливанию.'
			],
			[
				'Дошкольникам',
				'Чтение и творческие мастерские',
				'Дети знакомятся с буквами и звуками по методике Зайцева. В мастерских они пробуют разные материалы и создают поделки своими руками.'
			],
			[
				'Родителям и близким',
				'Встречи родителей',
				'На лекциях, семейных праздниках и совместных занятиях родители обмениваются опытом и обсуждают взросление ребёнка и первые дни в детском саду.'
			]
		],
		calendar: 'Городской календарь занятий',
		calendarText:
			'В городском календаре для занятий школы родителей указан адрес Saules iela 24. Проверьте место, время и условия записи на выбранную встречу.',
		aboutTitle: 'Клуб, созданный родителями',
		history:
			'Семьи Даугавпилса зарегистрировали общество в ноябре 2007 года. Здесь родители делятся практическими знаниями, знакомятся с педагогами и специалистами и сохраняют семейные традиции.',
		project:
			'Клуб проводит занятия для будущих родителей с 2008 года. Среди недавних проектов — городская программа «Школа молодых родителей».',
		directory: 'Городской справочник',
		registry: 'Регистр предприятий',
		reg: 'Регистрационный номер',
		online: 'Для детей 4–12 лет',
		onlineTitle: 'Познакомьтесь с учебной платформой',
		onlineText:
			'Атлас открытий можно попробовать в гостевом режиме. В семейном аккаунте каждый ребёнок выбирает героя и сохраняет заработанные в приключениях нашивки.',
		open: 'Открыть учебную платформу',
		contactTitle: 'Связаться с клубом',
		contactText:
			'Чтобы узнать о занятиях, записаться или договориться о первом визите, напишите в клуб или позвоните. Укажите интересующее занятие и, если это важно, возраст ребёнка.',
		address: 'Адрес клуба',
		phone: 'Вопросы о школе родителей',
		email: 'Электронная почта',

		photo: 'Лисёнок, котёнок и дракончик изучают карту у реки.',
		kit: 'Двое детей вместе со взрослым мастерят деревянный парусник.'
	}
};
