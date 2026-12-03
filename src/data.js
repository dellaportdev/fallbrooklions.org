		const memberPhotoPath = './images/members/';

		// Officer email: write only the part before the @ (for example 'president').
		// The page adds the domain below, so full addresses never appear in the page source,
		// which keeps them away from simple spam bots that scan websites for email addresses.
		const emailDomain = 'fallbrooklions.org';

		const members = [
			{ name: 'Alfonso Ramos', 	role: 'President', 									image: 'alfonso.png', 	email: 'president' },
			{ name: 'Gus Romero', 		role: 'First Vice President', 						image: 'gus.png', 		email: 'FirstVP' },
			{ name: 'Sharon Zornes', 	role: 'Treasurer', 									image: 'sharon.png', 	email: 'treasurer' },
			{ name: 'Karina Young', 	role: 'Secretary', 									image: 'karina.png', 	email: 'secretary' },
			{ name: 'Val Fujihara', 	role: 'Membership Chairperson', 					image: 'val.png', 		email: 'membershipchair' },
			{ name: 'Lorene Morris', 	role: 'Service Chairperson,Second Vice President', 	image: 'lorene.png', 	email: 'servicechair' },
		];

		const photoPath = 'https://fallbrooklions.org/images/photos/';
		const photos = [
			{ file: 'christmas1.jpg', 		caption: 'Fallbrook Lions at the Fallbrook Christmas Parade' },
			{ file: 'christmas2.jpg', 		caption: 'Fallbrook Lions at the Fallbrook Christmas Parade' },
			{ file: 'christmas3.jpg', 		caption: 'Fallbrook Lions at the Fallbrook Christmas Parade' },
			{ file: 'garden1.jpg', 			caption: 'Fallbrook Lions helping at the La Paloma School Garden' },
			{ file: 'garden2.jpg', 			caption: 'Fallbrook Lions helping at the La Paloma School Garden' },
			{ file: 'garden3.jpg', 			caption: 'Fallbrook Lions helping at the La Paloma School Garden' },
			{ file: 'ironman1.jpg', 		caption: 'Fallbrook Lions volunteering at the Ironman' },
			{ file: 'avocadofestival.jpg', 	caption: 'Fallbrook Lions at the Avocado Festival' },
		];

		const minutesPathTemplate = '/minutes/{D}-{YY} Fallbrook Ranch Lions Club meeting minutes.pdf';

		const meetingNotices = [
			{
				text: 'Happy Holidays! No more meetings for 2025.',
				start: null,
				end: '2026-01-01T00:00:00'
			},
			{
				text: 'Happy Holidays! No more meetings for 2026. See you on Tuesday, January 12.',
				start: '2026-11-25T00:00:00',
				end: '2027-01-01T00:00:00'
			}
		]

		const datesByYear = {
			2025: [
				"02-25", "03-11", "03-25", "04-08", "04-22",
				"05-13", "05-27", "06-10", "06-24", "07-08", "07-22", "08-12", "08-26",
				"09-09", "09-23", "10-14", "10-28", "11-18"
			],
			2026: [
				"01-13", "01-27", "02-10", "02-24",
				"03-10", "03-24", "04-14", "04-28",
				"05-12", "05-26", "06-09", "06-23",
				"07-14", "07-28", "08-11", "08-25",
				"09-08", "09-22", "10-13", "10-27",
				"11-10", "11-24"
			],
			2027: [
				"01-12", "01-26", "02-09", "02-23",
				"03-09", "03-23", "04-13", "04-27",
				"05-11", "05-25", "06-08", "06-22",
				"07-13", "07-27", "08-10", "08-24",
				"09-14", "09-28", "10-12", "10-26",
				"11-09", "11-23"
			]			
		};