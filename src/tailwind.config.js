const fontSizes = {
	xs: ['0.75rem', '1.333333'],
	sm: ['0.875rem', '1.428571'],
	base: ['1rem', '1.5'],
	lg: ['1.125rem', '1.555556'],
	xl: ['1.25rem', '1.4'],
	'2xl': ['1.5rem', '1.333333'],
	'3xl': ['1.875rem', '1.2'],
	'4xl': ['2.25rem', '1.111111'],
	'5xl': ['3rem', '1'],
	'6xl': ['3.75rem', '1']
};

module.exports = {
	content: ['./*.html', './src/*.js'],
	corePlugins: {
		lineHeight: false
	},
	plugins: [
		function ({ matchUtilities, theme }) {
			matchUtilities(
				{ leading: value => ({ '--tw-leading': value, 'line-height': value }) },
				{ values: theme('lineHeight') }
			);
		}
	],
	theme: {
		fontSize: Object.fromEntries(
			Object.entries(fontSizes).map(([k, [size, lh]]) => [k, [size, { lineHeight: `var(--tw-leading, ${lh})` }]])
		),
		extend: {
			colors: {
				paper: { DEFAULT: '#faf6ee', edge: '#ece4d3' },
				gold: { DEFAULT: '#fdc700', text: '#7a4f00' },
				navy: {
					DEFAULT: '#014d93',
					dark: '#013d78',
					deep: '#012d5a'
				},
				red: { 500: '#fb2c36', 700: '#c10007' },
				yellow: {
					50: '#fefce8', 100: '#fef9c2', 200: '#fff085', 300: '#ffdf20', 400: '#fdc700',
					500: '#f0b100', 700: '#a65f00', 900: '#733e0a'
				},
				green: { 100: '#dcfce7', 200: '#b9f8cf', 700: '#008236', 900: '#0d542b' },
				blue: {
					50: '#eff6ff', 100: '#dbeafe', 200: '#bedbff', 300: '#8ec5ff', 500: '#2b7fff', 600: '#155dfc',
					700: '#1447e6', 800: '#193cb8', 900: '#1c398e', 950: '#162456'
				},
				purple: { 100: '#f3e8ff', 200: '#e9d4ff', 900: '#59168b' },
				slate: {
					50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cad5e2', 700: '#314158', 800: '#1d293d'
				},
				gray: {
					50: '#f9fafb', 100: '#f3f4f6', 200: '#e5e7eb', 300: '#d1d5dc', 400: '#99a1af',
					500: '#6a7282', 600: '#4a5565', 700: '#364153', 800: '#1e2939', 900: '#101828'
				}
			},
			fontFamily: {
				sans: ['"Source Sans 3"', 'sans-serif'],
				serif: ['"Lora"', 'serif']
			},
			borderColor: {
				DEFAULT: 'currentColor'
			},
			borderRadius: {
				xs: '0.125rem',
				sm: '0.25rem',
				DEFAULT: '0.25rem'
			},
			boxShadow: {
				xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
				sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
				DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)'
			},
			ringWidth: {
				DEFAULT: '1px'
			}
		}
	}
};
