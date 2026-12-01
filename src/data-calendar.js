const calendarEventCategories = [
	{
		id: 'meeting',
		label: 'Club Meeting',
		icon: 'fa-calendar-check',
		badgeClass: 'bg-blue-100 text-blue-900 border-blue-200'
	},
	{
		id: 'fundraiser',
		label: 'Fundraiser',
		icon: 'fa-hand-holding-heart',
		badgeClass: 'bg-rose-100 text-rose-900 border-rose-300'
	},
	{
		id: 'service',
		label: 'Service Project',
		icon: 'fa-people-carry-box',
		badgeClass: 'bg-green-100 text-green-900 border-green-300'
	},
	{
		id: 'community',
		label: 'Community Event',
		icon: 'fa-people-group',
		badgeClass: 'bg-purple-100 text-purple-900 border-purple-300'
	},
	{
		id: 'club',
		label: 'Club Event',
		icon: 'fa-users',
		badgeClass: 'bg-navy text-gold border-gold'
	},
	{
		id: 'federal-holiday',
		label: 'Federal Holiday',
		icon: 'fa-flag-usa',
		badgeClass: 'bg-slate-100 text-slate-800 border-slate-300'
	},
	{
		id: 'california-holiday',
		label: 'California State Holiday',
		icon: 'fa-star',
		badgeClass: 'bg-amber-100 text-amber-900 border-amber-300'
	},
	{
		id: 'observance',
		label: 'Calendar Observance',
		icon: 'fa-calendar-day',
		badgeClass: 'bg-sky-100 text-sky-900 border-sky-300'
	},
	{
		id: 'local',
		label: 'Around Fallbrook',
		icon: 'fa-location-dot',
		badgeClass: 'bg-teal-100 text-teal-900 border-teal-300'
	},
	{
		id: 'district4l6',
		label: 'Lions D4-L6',
		icon: 'fa-shield-halved',
		badgeClass: 'bg-navy text-gold border-gold'
	},
];

// Filter buttons at the top of the calendar page.
// Each button shows events from the listed categories (the "id" values above).
// A button is hidden automatically when it has no upcoming events.
// Holidays and observances have their own "Include holidays" checkbox instead.
const calendarFilterGroups = [
	{ id: 'volunteer', label: 'Volunteer & Service', icon: 'fa-people-carry-box', categories: ['service'] },
	{ id: 'fundraiser', label: 'Fundraisers', icon: 'fa-hand-holding-heart', categories: ['fundraiser'] },
	{ id: 'community', label: 'Around Town', icon: 'fa-people-group', categories: ['community', 'local'] },
	{ id: 'lions', label: 'Lions Club', icon: 'fa-users', categories: ['meeting', 'club', 'district4l6'] }
];

const calendarRecurringDatesByYear = {
	clubMeeting: {
		2025: [
			'2025-02-25',
			'2025-03-11', '2025-03-25',
			'2025-04-08', '2025-04-22',
			'2025-05-13', '2025-05-27',
			'2025-06-10', '2025-06-24',
			'2025-07-08', '2025-07-22',
			'2025-08-12', '2025-08-26',
			'2025-09-09', '2025-09-23',
			'2025-10-14', '2025-10-28',
			'2025-11-18'
		],
		2026: [
			'2026-01-13', '2026-01-27',
			'2026-02-10', '2026-02-24',
			'2026-03-10', '2026-03-24',
			'2026-04-14', '2026-04-28',
			'2026-05-12', '2026-05-26',
			'2026-06-09', '2026-06-23',
						 '2026-07-28',
			'2026-08-11', '2026-08-25',
			'2026-09-08', '2026-09-22',
			'2026-10-13', '2026-10-27',
			'2026-11-10', '2026-11-24'
		],
		2027: [
			'2027-01-12', '2027-01-26',
			'2027-02-09', '2027-02-23',
			'2027-03-09', '2027-03-23',
			'2027-04-13', '2027-04-27',
			'2027-05-11', '2027-05-25',
			'2027-06-08', '2027-06-22',
			'2027-07-13', '2027-07-27',
			'2027-08-10', '2027-08-24',
			'2027-09-14', '2027-09-28',
			'2027-10-12', '2027-10-26',
			'2027-11-09', '2027-11-23'
		]
	}
};

const getRecurringDates = (key, years = null) => {
	const dateGroup = calendarRecurringDatesByYear[key] || {};
	const selectedYears = years || Object.keys(dateGroup);

	return selectedYears.reduce((all, year) => all.concat(dateGroup[year] || []), []);
};

// Generates weekly YYYY-MM-DD dates without UTC date shifting.
const getWeeklyDates = (startDate, endDate) => {
	const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
	const [endYear, endMonth, endDay] = endDate.split('-').map(Number);
	const current = new Date(startYear, startMonth - 1, startDay);
	const end = new Date(endYear, endMonth - 1, endDay);
	const dates = [];

	while (current <= end) {
		const year = current.getFullYear();
		const month = String(current.getMonth() + 1).padStart(2, '0');
		const day = String(current.getDate()).padStart(2, '0');

		dates.push(`${year}-${month}-${day}`);
		current.setDate(current.getDate() + 7);
	}

	return dates;
};

const calendarRecurringEventSets = [
	{
		id: 'club-meeting',
		title: 'Fallbrook Ranch Lions Club Meeting',
		calendarLabel: 'Club Meeting',
		repeatLabel: '2nd & 4th Tuesday of the month',
		category: 'meeting',
		startTime: '18:00',
		endTime: '19:00',
		timezone: 'America/Los_Angeles',
		summary: 'Regular Fallbrook Ranch Lions Club meeting. Visitors and prospective members are welcome.',
		locationName: 'Community Health & Wellness Center',
		locationAddress: '1636 E. Mission Rd., Fallbrook, CA 92028',
		room: 'Room 4, unless posted signs indicate a change',
		links: [
			{
				label: 'Directions',
				href: 'https://maps.app.goo.gl/Akk6pw1LT7Rgi8pY7'
			}
		],
		dates: getRecurringDates('clubMeeting')
	},
	{
		id: 'fallbrook-farmers-market',
		title: 'Farmers Market Downtown on Main Ave.',
		calendarLabel: 'Farmers Market',
		repeatLabel: 'Every Saturday',
		category: 'local',
		startTime: '09:00',
		endTime: '13:00',
		timezone: 'America/Los_Angeles',
		summary: 'Weekly farmers market featuring local vendors in downtown Fallbrook.',
		locationName: 'Downtown Fallbrook',
		locationAddress: 'Main Ave., Fallbrook, CA 92028',
		links: [
			{
				label: 'Learn More',
				href: 'https://business.fallbrookchamberofcommerce.org/eventcalendar/Details/farmers-market-downtown-on-main-ave-1741224?sourceTypeId=Website'
			}
		],
		showInList: false,
		dates: getWeeklyDates('2026-07-25', '2027-12-31')
	}
];

const calendarSingleEvents = [

	{
		id: 'rummage-sale-2026',
		title: 'Rummage Sale Fundraiser',
		category: 'fundraiser',
		start: '2026-02-21T10:00:00',
		end: '2026-02-21T15:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Rummage sale fundraiser to benefit the Fallbrook Ranch Lions Club Sight Campaign, raising funds to provide vision services to local students.',
		locationName: 'Community Health & Wellness Center',
		locationAddress: '1636 E. Mission Rd., Fallbrook, CA 92028',
		links: [
			{
				label: 'Download Flyer',
				href: './files/Rummage Sale 8.5x11 color.pdf'
			},
			{
				label: 'Directions',
				href: 'https://maps.app.goo.gl/kfxLbUSMyRGHMvMB9'
			}
		]
	},
	{
		id: 'installation-dinner-2026',
		title: 'Fallbrook Ranch Installation Dinner',
		category: 'club',
		start: '2026-07-14T18:00:00',
		end: null,
		timezone: 'America/Los_Angeles',
		summary: 'Installation dinner at Backdraft Bar & Grill in Bonsall at 6pm.',
		locationName: 'Backdraft Bar & Grill',
		locationAddress: '5525 Mission Rd., Ste. F, Bonsall, CA',
		links: [
			{
				label: 'Directions',
				href: 'https://maps.app.goo.gl/69RFt2HS1FLPfSHY6'
			}
		]
	},
	{
		id: 'rummage-sale-fundraiser-2026-10-17',
		title: 'Rummage Sale Fundraiser',
		category: 'fundraiser',
		start: '2026-10-17T10:00:00',
		end: '2026-10-17T15:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Rummage sale fundraiser at the Community Health & Wellness Center.',
		locationName: 'Community Health & Wellness Center',
		locationAddress: '1636 E. Mission Rd., Fallbrook, CA 92028',
		links: [
			{
				label: 'Directions',
				href: 'https://maps.app.goo.gl/qfp5p3bAynE7cohk7'
			}
		]
	},
	{
		id: 'fallbrook-avocado-festival-2026',
		title: 'Fallbrook Avocado Festival',
		category: 'local',
		start: '2026-04-19T09:00:00',
		end: '2026-04-19T17:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Annual downtown Fallbrook celebration featuring avocados, local vendors, food, and community activities. Free admission.',
		locationName: 'Downtown Fallbrook',
		locationAddress: 'Main Avenue, Fallbrook, CA 92028',
		links: [
			{
				label: 'Learn More',
				href: 'https://www.fallbrookchamberofcommerce.org/avocado-festival/'
			}
		]
	},
	{
		id: 'fallbrook-avocado-festival-2027',
		title: 'Fallbrook Avocado Festival',
		category: 'local',
		start: '2027-04-18T09:00:00',
		end: '2027-04-18T17:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Annual downtown Fallbrook celebration featuring avocados, local vendors, food, and community activities. Free admission.',
		locationName: 'Downtown Fallbrook',
		locationAddress: 'Main Avenue, Fallbrook, CA 92028',
		links: [
			{
				label: 'Learn More',
				href: 'https://www.fallbrookchamberofcommerce.org/avocado-festival/'
			}
		]
	},
	{
		id: 'fallbrook-veterans-day-parade-2026',
		title: 'Veterans Day Parade',
		category: 'local',
		start: '2026-11-11T10:00:00',
		end: '2026-11-11T12:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Fallbrook Veterans Day Parade along Main Avenue. The parade begins at Fallbrook Street and ends at Alvarado Street.',
		locationName: 'Main Avenue',
		locationAddress: 'Fallbrook, CA 92028',
		links: [
			{
				label: 'Learn More',
				href: 'https://business.fallbrookchamberofcommerce.org/eventcalendar/Details/veteran-s-day-parade-1618784?sourceTypeId=Website'
			},
			{
				label: 'Flyer',
				href: 'https://res.cloudinary.com/micronetonline/image/upload/q_auto,f_auto,c_limit,w_1545,h_2000/v1777411908/tenants/02941da0-874d-452c-9aa3-e2b0a80d2303/2bf4c73bbb054078a22f4ac1e98361fb/Veterans-Day-2026.png'
			}
		]
	},
	{
		id: 'dine-to-donate-katys-2026',
		title: "Dine to Donate at Katy's Diner",
		calendarLabel: 'Dine to Donate',
		category: 'fundraiser',
		start: '2026-12-06T00:00:00',
		end: '2026-12-12T23:59:59',
		timezone: 'America/Los_Angeles',
		allDay: true,
		summary: "Eat at Katy's Diner any day from December 6 to 12 and show the flyer to your server during dine-in service. 20% of dining profits support the Fallbrook Ranch Lions Club Foundation's Sight Campaign.",
		locationName: "Katy's Diner",
		locationAddress: '1415 S. Mission Rd., Fallbrook, CA 92028',
		links: [
			{
				label: 'Flyer & Details',
				href: './dinetodonate.html'
			}
		]
	},
	{
		id: 'fallbrook-christmas-parade-2026',
		title: 'Fallbrook Christmas Parade',
		category: 'local',
		start: '2026-12-05T17:00:00',
		end: null,
		timezone: 'America/Los_Angeles',
		summary: 'Annual Christmas parade through downtown Fallbrook. The parade is held rain or shine.',
		locationName: 'Downtown Main Avenue',
		locationAddress: 'Fallbrook, CA 92028',
		links: [
			{
				label: 'Learn More',
				href: 'https://www.fallbrookchamberofcommerce.org/fallbrook-christmas-parade/'
			}
		]
	},
	{
		id: 'fallbrook-wine-trail-2026',
		title: 'Fallbrook Wine Trail',
		category: 'local',
		start: '2026-07-08T00:00:00',
		end: '2026-08-16T23:59:59',
		timezone: 'America/Los_Angeles',
		summary: 'Explore participating wineries and wine-related destinations throughout the Fallbrook area from July 8 through August 16.',
		locationName: 'Fallbrook Wine Country',
		locationAddress: 'Fallbrook, CA 92028',
		allDay: true,
		links: [
			{
				label: 'Learn More',
				href: 'https://business.fallbrookchamberofcommerce.org/eventcalendar/Details/fallbrook-wine-trail-july-8-august-16-1618781?sourceTypeId=Website'
			},
			{
				label: 'Flyer',
				href: 'https://res.cloudinary.com/micronetonline/image/upload/q_auto,f_auto,c_crop,w_1430,h_2000,x_-1/v1781205861/tenants/02941da0-874d-452c-9aa3-e2b0a80d2303/4efd31fc63a0411fb9206c8fbf83e79c/Fallbrook-Wine-Trail-2026.png'
			}

		]
	},
	{
		id: 'fallbrook-scarecrow-days-2026',
		title: 'Scarecrow Days 2026',
		category: 'local',
		start: '2026-10-01T00:00:00',
		end: '2026-10-31T23:59:59',
		timezone: 'America/Los_Angeles',
		summary: 'Scarecrows of all categories will be displayed at businesses and residences throughout Fallbrook during October. Activities include workshops, a scavenger hunt, registration, rentals, and a kids corner.',
		locationName: 'Throughout Fallbrook',
		locationAddress: 'Workshop location: 300 N. Brandon Rd., Suite 8, Fallbrook, CA 92028',
		allDay: true,
		links: [
			{
				label: 'Learn More',
				href: 'https://www.fallbrookchamberofcommerce.org/fallbrook-harvest-faire-october/#scarecrowdays'
			},
			{
				label: 'Flyer',
				href: 'https://www.fallbrookchamberofcommerce.org/wp-content/uploads/sites/1842/2026/05/Scarecrows-of-all-categories-will-be-displayed-at-businesses-and-residences-throughout-October--1024x512.jpg.webp'
			}
		]
	},
	{
		id: 'fallbrook-harvest-faire-2026',
		title: 'Fallbrook Harvest Faire',
		category: 'local',
		start: '2026-10-18T09:00:00',
		end: '2026-10-18T16:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Annual Fallbrook Harvest Faire featuring seasonal activities, local vendors, entertainment, and community attractions.',
		locationName: 'Downtown Fallbrook',
		locationAddress: 'Main Avenue, Fallbrook, CA 92028',
		links: [
			{
				label: 'Learn More',
				href: 'https://www.fallbrookchamberofcommerce.org/fallbrook-harvest-faire-october/'
			},
			{
				label: 'Flyer',
				href: 'https://www.fallbrookchamberofcommerce.org/wp-content/uploads/sites/1842/2026/05/Harvest-Faire-Flyer-2026-768x994.jpg.webp'
			}
		]
	},
	{
		id: 'fallbrook-village-artisan-faire-2026',
		title: 'Village Artisan Faire 2026',
		category: 'local',
		start: '2026-11-28T09:00:00',
		end: '2026-11-28T15:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'A showcase of locally handmade crafts, artisan products, artwork, live music, and holiday attractions in downtown Fallbrook.',
		locationName: 'Downtown Fallbrook',
		locationAddress: 'Main Avenue, Fallbrook, CA 92028',
		links: [
			{
				label: 'Learn More',
				href: 'https://business.fallbrookchamberofcommerce.org/eventcalendar/Details/save-the-date-village-artisan-faire-2026-1618785?sourceTypeId=Website'
			},
			{
				label: 'Flyer',
				href: 'https://res.cloudinary.com/micronetonline/image/upload/q_auto,f_auto,c_limit,w_1275,h_1650/v1783543414/tenants/02941da0-874d-452c-9aa3-e2b0a80d2303/de505522e75a40d9bdaf73efa2c64338/VAF-flyer-2026.jpg'
			}
		]
	},
	{
		id: 'fallbrook-annual-golf-tournament-2026',
		title: 'Annual Golf Tournament 2026',
		category: 'local',
		start: '2026-09-28T09:00:00',
		end: '2026-09-28T16:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Annual Fallbrook Chamber of Commerce golf tournament at The Havens Country Club.',
		locationName: 'The Havens Country Club',
		locationAddress: '29354 Vista Valley Dr., Vista, CA 92084',
		links: [
			{
				label: 'Learn More',
				href: 'https://business.fallbrookchamberofcommerce.org/eventcalendar/Details/save-the-date-annual-golf-tournament-2026-1618782?sourceTypeId=Website'
			},
			{
				label: 'Flyer',
				href: 'https://res.cloudinary.com/micronetonline/image/upload/q_auto,f_auto,c_limit,w_1545,h_2000/v1778799583/tenants/02941da0-874d-452c-9aa3-e2b0a80d2303/7e9e76a873574df99a187b87fbab5263/Golf-Tournament-Flyer-2026.png'
			}
		]
	}
];

const calendarDistrict4L6Events = [
	{
		id: 'district4l6-tea-time-fundraiser-2026',
		title: 'Tea Time Fundraiser',
		category: 'district4l6',
		start: '2026-06-27T11:00:00',
		end: '2026-06-27T13:30:00',
		timezone: 'America/Los_Angeles',
		summary: 'Fundraiser supporting the Blind Community Center of San Diego, a District 4-L6 endorsed project.',
		locationName: 'Blind Community Center Ballroom',
		locationAddress: '1805 Upas Street, San Diego, CA 92103',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/fd1ef7d0-191f-4b65-8048-8e5adf14b0fe.png?rdr=true'
			}
		]
	},
	{
		id: 'district4l6-installation-2026',
		title: 'District 4-L6 Installation of Officers and Cabinet Members',
		category: 'district4l6',
		start: '2026-08-01T11:00:00',
		end: '2026-08-01T16:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'District 4-L6 installation luncheon honoring incoming officers, cabinet members, and heroes in service.',
		locationName: 'DoubleTree by Hilton San Diego Bayside',
		locationAddress: '4875 N. Harbor Drive, San Diego, CA 92106',
		links: [
			{
				label: 'Register',
				href: 'https://forms.gle/BYY1LoAis21quPt9A'
			},
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/f2b1fc92-5fb7-4d3a-9eaf-21cd6f3b9f3c.png?rdr=true'
			}
		]
	},
	{
		id: 'district4l6-multi-club-installation-2026',
		title: 'District 4-L6 Multi-Club Installation',
		category: 'district4l6',
		start: '2026-08-15T11:00:00',
		end: '2026-08-15T15:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Multi-club installation of new officers and induction of new members.',
		locationName: 'Crowne Plaza San Diego',
		locationAddress: '2270 Hotel Circle N., San Diego, CA 92108',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/81645d41-b089-4449-bc20-7258ec121033.png?rdr=true'
			}
		]
	},
	{
		id: 'district4l6-veterans-of-the-year-2026',
		title: 'Lions Veterans of the Year Luncheon',
		category: 'district4l6',
		start: '2026-11-07T11:00:00',
		end: '2026-11-07T15:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'District 4-L6 annual recognition luncheon honoring the dedicated service of Lion veterans.',
		locationName: 'Venue to be announced',
		locationAddress: '',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/f305bc74-fd7b-4e56-b35a-8ef1aa65f159.jpg?rdr=true'
			}
		]
	},
	{
		id: 'district4l6-holiday-party-2026',
		title: 'District 4-L6 Holiday Party',
		category: 'district4l6',
		start: '2026-12-13T13:00:00',
		end: '2026-12-13T17:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'District 4-L6 holiday luncheon.',
		locationName: 'Legacy Resort Hotel & Spa',
		locationAddress: '875 Hotel Cir S, San Diego, CA 92108',		
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/e9bcbea8-a223-4bd2-85c7-c089085c5079.png?rdr=true'
			}
		]
	},
	{
		id: 'district4l6-melvin-jones-luncheon-2027',
		title: 'District 4-L6 LCIF Melvin Jones Luncheon',
		category: 'district4l6',
		start: '2027-01-09T11:00:00',
		end: '2027-01-09T15:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'District 4-L6 LCIF luncheon honoring the legacy of Lions Clubs International founder Melvin Jones.',
		locationName: 'Elks Lodge',
		locationAddress: '1400 E Washington Ave, El Cajon, CA 92019',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/5892fae1-36c7-441b-b9c5-b041aa149751.png?rdr=true'
			}
		]
	},
	{
		id: 'miramar-americas-250th-concert-2026',
		title: 'America’s 250th Birthday Patriotic Concert',
		category: 'district4l6',
		start: '2026-07-25T09:00:00',
		end: '2026-07-25T11:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Veterans and community patriotic concert celebrating the 250th birthday of the United States.',
		locationName: 'Miramar National Cemetery',
		locationAddress: '5795 Nobel Drive, San Diego, CA 92122',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/8ad0a153-b957-46c5-9f4e-b6dfa884d2f7.png?rdr=true'
			}
		]
	},
	{
		id: 'west-shores-taco-fundraiser-2026',
		title: 'West Shores Lions Club Taco Fundraiser',
		category: 'district4l6',
		start: '2026-06-26T00:00:00',
		end: '2026-06-27T23:59:00',
		timezone: 'America/Los_Angeles',
		summary: 'Two-day taco fundraiser hosted by the West Shores Lions Club.',
		locationName: 'Next to Lorenzo\'s',
		locationAddress: 'Scrott Drive, (Service Road) Desert Shores, CA',		
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/4ce28855-551e-4045-b869-7622687e065d.jpg?rdr=true'
			}
		]
	},
	{
		id: 'san-diego-forever-installation-2026',
		title: 'San Diego Forever Lions Club Installation',
		category: 'district4l6',
		start: '2026-06-27T19:00:00',
		end: '2026-06-28T00:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Installation of officers and induction of new members.',
		locationName: 'Dance Headquarters',
		locationAddress: '5035 Shawline Street, San Diego, CA 92111',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/e7dec96d-8a6d-43e0-9863-b1118be60ad1.jpg?rdr=true'
			}
		]
	},
	{
		id: 'downtown-san-diego-installation-2026',
		title: 'The Downtown San Diego Lions Club Installation Dinner',
		category: 'district4l6',
		start: '2026-06-30T18:00:00',
		end: null,
		timezone: 'America/Los_Angeles',
		summary: 'Installation dinner with a 6:00 p.m. reception followed by dinner at 7:00 p.m.',
		locationName: 'Lions Manor',
		locationAddress: '310 Market Street, San Diego, CA',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/406e42ac-e64b-4b61-9034-0738cc4d97fc.jpg?rdr=true'
			}
		]
	},
	{
		id: 'national-city-carnival-2026',
		title: 'National City Host Lions Club 80th Annual Carnival',
		category: 'district4l6',
		start: '2026-07-01T17:00:00',
		end: '2026-07-05T23:00:00',
		timezone: 'America/Los_Angeles',
		summary: 'Five-day community carnival with rides, games, food, entertainment, and July 4 fireworks.',
		locationName: 'Kimball Park',
		locationAddress: '12th Street and D Avenue, National City, CA',
		links: [
			{
				label: 'Flyer 1',
				href: 'https://files.constantcontact.com/7a2c84d9001/98867f42-b7f8-429c-a074-6e833ec0717a.jpg?rdr=true'
			},
			{
				label: 'Flyer 2',
				href: 'https://files.constantcontact.com/7a2c84d9001/6bc4e162-909b-486e-b283-f96e1eacff80.png?rdr=true'
			},
			{
				label: 'Flyer 3',
				href: 'https://files.constantcontact.com/7a2c84d9001/e5acf937-7730-4282-a0fe-e6df1144e232.png?rdr=true'
			},

		]
	},
	{
		id: 'san-diego-majestic-casino-run-2026',
		title: 'San Diego Majestic Lions Casino Run',
		category: 'district4l6',
		start: '2026-07-26T08:30:00',
		end: '2026-07-26T15:30:00',
		timezone: 'America/Los_Angeles',
		summary: 'Fundraising casino bus trip to Viejas benefiting the club’s humanitarian services.',
		locationName: 'Sweetwater Park & Ride',
		locationAddress: '2300 Sweetwater Road, National City, CA 91950',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/dc1e1a38-d3f9-4ceb-b502-afff229541e8.png?rdr=true'
			}
		]
	},
	{
		id: 'lemon-grove-car-show-2027',
		title: 'Lemon Grove Lions Club Car Show Fundraiser',
		category: 'district4l6',
		start: '2027-07-26T00:00:00',
		end: null,
		timezone: 'America/Los_Angeles',
		summary: 'Car show fundraiser. (Flyer lists 2026)',
		locationName: 'Mount Miguel High School',
		locationAddress: '9595 Blossom Ln, Spring Valley CA 91977',
		links: [
			{
				label: 'Event Information',
				href: 'https://www.paypal.com/'
			},
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/f6fc2a03-0860-476f-a2c2-5eef1f06f7be.jpg?rdr=true'
			}
		]
	},
	{
		id: 'san-diego-pathfinders-installation-2026',
		title: 'San Diego Pathfinders Lions Club Installation',
		category: 'district4l6',
		start: '2026-09-12T00:00:00',
		end: null,
		timezone: 'America/Los_Angeles',
		summary: 'Installation event hosted by the San Diego Pathfinders Lions Club.',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/a4457962-28b8-4e16-af52-5ad1736f39ef.png?rdr=true'
			}
		]
	},
	{
		id: 'oceanside-sea-lions-golf-tournament-2026',
		title: 'Oceanside Sea Lions Golf Tournament',
		category: 'district4l6',
		start: '2026-09-26T00:00:00',
		end: null,
		timezone: 'America/Los_Angeles',
		summary: 'Golf tournament hosted by the Oceanside Sea Lions.',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/00c78a6e-f2b6-4851-a0fc-663df719ff83.png?rdr=true'
			}
		]
	},
	{
		id: 'san-diego-stars-installation-2026',
		title: 'San Diego Stars Lions Club Installation and Induction',
		category: 'district4l6',
		start: '2026-10-23T00:00:00',
		end: null,
		timezone: 'America/Los_Angeles',
		summary: 'Sixth annual installation of officers and induction of new members.',
		links: [
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/64afe0da-b6c4-4e61-a29f-d93c4acd93ed.png?rdr=true'
			}
		]
	},
	{
		id: 'lions-international-convention-2026',
		title: '107th Lions International Convention',
		category: 'district4l6',
		start: '2026-07-03T00:00:00',
		end: '2026-07-07T23:59:00',
		timezone: 'Asia/Hong_Kong',
		summary: 'Lions International Convention in Hong Kong, including the International Parade on July 7.',
		locationName: 'Hong Kong',
		locationAddress: '',
		links: [
			{
				label: 'Convention Registration',
				href: 'https://www.mcievents.com/'
			},
			{
				label: 'Flyer',
				href: 'https://files.constantcontact.com/7a2c84d9001/dde024b2-a5e9-4715-8e01-fa3eea910632.jpg?rdr=true'
			}
		]
	}
];

const federalHolidayDefinitions = {
	newYearsDay: {
		title: 'New Year\u2019s Day',
		slug: 'new-years-day'
	},
	martinLutherKingJrDay: {
		title: 'Birthday of Martin Luther King, Jr.',
		slug: 'martin-luther-king-jr-day'
	},
	washingtonsBirthday: {
		title: 'Washington\u2019s Birthday',
		slug: 'washingtons-birthday'
	},
	memorialDay: {
		title: 'Memorial Day',
		slug: 'memorial-day'
	},
	juneteenth: {
		title: 'Juneteenth National Independence Day',
		slug: 'juneteenth'
	},
	independenceDay: {
		title: 'Independence Day',
		slug: 'independence-day'
	},
	laborDay: {
		title: 'Labor Day',
		slug: 'labor-day'
	},
	columbusDay: {
		title: 'Columbus Day',
		slug: 'columbus-day'
	},
	veteransDay: {
		title: 'Veterans Day',
		slug: 'veterans-day'
	},
	thanksgivingDay: {
		title: 'Thanksgiving Day',
		slug: 'thanksgiving-day'
	},
	christmasDay: {
		title: 'Christmas Day',
		slug: 'christmas-day'
	}
};

/*
 * These use the actual calendar date of the holiday.
 * observedDate is included when the federal employee holiday differs.
 */
const federalHolidayDatesByYear = {
	2026: {
		newYearsDay: {
			date: '2026-01-01'
		},
		martinLutherKingJrDay: {
			date: '2026-01-19'
		},
		washingtonsBirthday: {
			date: '2026-02-16'
		},
		memorialDay: {
			date: '2026-05-25'
		},
		juneteenth: {
			date: '2026-06-19'
		},
		independenceDay: {
			date: '2026-07-04',
			observedDate: '2026-07-03'
		},
		laborDay: {
			date: '2026-09-07'
		},
		columbusDay: {
			date: '2026-10-12'
		},
		veteransDay: {
			date: '2026-11-11'
		},
		thanksgivingDay: {
			date: '2026-11-26'
		},
		christmasDay: {
			date: '2026-12-25'
		}
	},
	2027: {
		newYearsDay: {
			date: '2027-01-01'
		},
		martinLutherKingJrDay: {
			date: '2027-01-18'
		},
		washingtonsBirthday: {
			date: '2027-02-15'
		},
		memorialDay: {
			date: '2027-05-31'
		},
		juneteenth: {
			date: '2027-06-19',
			observedDate: '2027-06-18'
		},
		independenceDay: {
			date: '2027-07-04',
			observedDate: '2027-07-05'
		},
		laborDay: {
			date: '2027-09-06'
		},
		columbusDay: {
			date: '2027-10-11'
		},
		veteransDay: {
			date: '2027-11-11'
		},
		thanksgivingDay: {
			date: '2027-11-25'
		},
		christmasDay: {
			date: '2027-12-25',
			observedDate: '2027-12-24'
		}
	},
	2028: {
		newYearsDay: {
			date: '2028-01-01',
			observedDate: '2027-12-31'
		},
		martinLutherKingJrDay: {
			date: '2028-01-17'
		},
		washingtonsBirthday: {
			date: '2028-02-21'
		},
		memorialDay: {
			date: '2028-05-29'
		},
		juneteenth: {
			date: '2028-06-19'
		},
		independenceDay: {
			date: '2028-07-04'
		},
		laborDay: {
			date: '2028-09-04'
		},
		columbusDay: {
			date: '2028-10-09'
		},
		veteransDay: {
			date: '2028-11-11',
			observedDate: '2028-11-10'
		},
		thanksgivingDay: {
			date: '2028-11-23'
		},
		christmasDay: {
			date: '2028-12-25'
		}
	}
};

const californiaStateHolidayDefinitions = {
	newYearsDay: {
		title: 'New Year\u2019s Day',
		slug: 'new-years-day'
	},
	martinLutherKingJrDay: {
		title: 'Martin Luther King Jr. Day',
		slug: 'martin-luther-king-jr-day'
	},
	presidentsDay: {
		title: 'Presidents\u2019 Day',
		slug: 'presidents-day'
	},
	farmworkersDay: {
		title: 'Farmworkers Day',
		slug: 'farmworkers-day'
	},
	memorialDay: {
		title: 'Memorial Day',
		slug: 'memorial-day'
	},
	independenceDay: {
		title: 'Independence Day',
		slug: 'independence-day'
	},
	laborDay: {
		title: 'Labor Day',
		slug: 'labor-day'
	},
	veteransDay: {
		title: 'Veterans Day',
		slug: 'veterans-day'
	},
	thanksgivingDay: {
		title: 'Thanksgiving Day',
		slug: 'thanksgiving-day'
	},
	dayAfterThanksgiving: {
		title: 'Day after Thanksgiving',
		slug: 'day-after-thanksgiving'
	},
	christmasDay: {
		title: 'Christmas Day',
		slug: 'christmas-day'
	}
};

/*
 * CalHR currently publishes this official 2026 schedule.
 * Add later years here as CalHR publishes them.
 */
const californiaStateHolidayDatesByYear = {
	2026: {
		newYearsDay: '2026-01-01',
		martinLutherKingJrDay: '2026-01-19',
		presidentsDay: '2026-02-16',
		farmworkersDay: '2026-03-31',
		memorialDay: '2026-05-25',
		independenceDay: '2026-07-04',
		laborDay: '2026-09-07',
		veteransDay: '2026-11-11',
		thanksgivingDay: '2026-11-26',
		dayAfterThanksgiving: '2026-11-27',
		christmasDay: '2026-12-25'
	}
};

const calendarObservanceDefinitions = {
	valentinesDay: {
		title: 'Valentine\u2019s Day',
		slug: 'valentines-day',
		summary: 'Common calendar observance.'
	},
	stPatricksDay: {
		title: 'St. Patrick\u2019s Day',
		slug: 'st-patricks-day',
		summary: 'Common calendar observance.'
	},
	easterSunday: {
		title: 'Easter Sunday',
		slug: 'easter-sunday',
		summary: 'Christian observance.'
	},
	earthDay: {
		title: 'Earth Day',
		slug: 'earth-day',
		summary: 'Environmental observance.'
	},
	mothersDay: {
		title: 'Mother\u2019s Day',
		slug: 'mothers-day',
		summary: 'Common calendar observance.'
	},
	fathersDay: {
		title: 'Father\u2019s Day',
		slug: 'fathers-day',
		summary: 'Common calendar observance.'
	},
	halloween: {
		title: 'Halloween',
		slug: 'halloween',
		summary: 'Common calendar observance.'
	},
	newYearsEve: {
		title: 'New Year\u2019s Eve',
		slug: 'new-years-eve',
		summary: 'Common calendar observance.'
	}
};

const calendarObservanceDatesByYear = {
	2026: {
		valentinesDay: '2026-02-14',
		stPatricksDay: '2026-03-17',
		easterSunday: '2026-04-05',
		earthDay: '2026-04-22',
		mothersDay: '2026-05-10',
		fathersDay: '2026-06-21',
		halloween: '2026-10-31',
		newYearsEve: '2026-12-31'
	},
	2027: {
		valentinesDay: '2027-02-14',
		stPatricksDay: '2027-03-17',
		easterSunday: '2027-03-28',
		earthDay: '2027-04-22',
		mothersDay: '2027-05-09',
		fathersDay: '2027-06-20',
		halloween: '2027-10-31',
		newYearsEve: '2027-12-31'
	},
	2028: {
		valentinesDay: '2028-02-14',
		stPatricksDay: '2028-03-17',
		easterSunday: '2028-04-16',
		earthDay: '2028-04-22',
		mothersDay: '2028-05-14',
		fathersDay: '2028-06-18',
		halloween: '2028-10-31',
		newYearsEve: '2028-12-31'
	}
};