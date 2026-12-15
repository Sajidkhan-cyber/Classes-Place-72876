import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
    // Plain static HTML output, suitable for any web host (e.g. Hostinger public_html).
    output: 'static',
    // Set SITE_URL to the address this site is served from (e.g. https://blog.example.com).
    // Canonical, social and sitemap links are only written when it is set, so they never
    // point at a placeholder domain.
    site: process.env.SITE_URL || undefined,
    vite: {
        plugins: [tailwindcss()]
    },
    server: {
        port: 3000
    }
});
