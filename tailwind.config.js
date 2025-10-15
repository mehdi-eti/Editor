/**
 * @format
 * @type {import('tailwindcss').Config}
 */

module.exports = {
	content: [
		"./src/**/*.{ts,tsx}", // Scans all TypeScript and TSX files in src/ for Tailwind classes
		"./index.html", // Include the main HTML file
	],
	theme: {
		extend: {
			screens: {
				md: "782px", // Custom medium breakpoint
				lg: "1024px", // Custom large breakpoint
			},
			colors: {
				"brand-blue": "#3858E9", // Custom brand colors
				"brand-dark": "#1E293B",
				"brand-light": "#F1F5F9",
				"brand-gray": "#64748B",
			},
		},
	},
	plugins: [], // Add any existing or required plugins here
};
