/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./app/**/*.{js,jsx,ts,tsx}",
        "./components/**/*.{js,jsx,ts,tsx}",
        "./lib/**/*.{js,jsx,ts,tsx}"
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#ffe5e5',
                    100: '#ffb8b8',
                    200: '#ff8a8a',
                    300: '#ff5c5c',
                    400: '#ff2e2e',
                    500: '#ff0000',
                    600: '#cc0000',
                    700: '#990000',
                    800: '#660000',
                    900: '#330000'
                }
            }
        }
    },
    // line-clamp plugin included by default in Tailwind v3.3+
    plugins: []
};
