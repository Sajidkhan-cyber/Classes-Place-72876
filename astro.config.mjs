import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
    // Plain static HTML output, suitable for any web host (e.g. Hostinger public_html).
    output: 'static',
    // Set SITE_URL to your real domain (e.g. https://example.com) for correct canonical/social links.
    site: process.env.SITE_URL || 'https://example.com',
    vite: {
        plugins: [tailwindcss()]
    },
    server: {
        port: 3000
    }
});
