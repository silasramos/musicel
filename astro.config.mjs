import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.musicel.com.br',
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return pathname !== '/404/' && pathname !== '/404' && pathname !== '/finalizar-pedido/' && pathname !== '/finalizar-pedido';
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
