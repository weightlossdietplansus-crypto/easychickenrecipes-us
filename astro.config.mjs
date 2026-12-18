import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({ site:'https://easychickenrecipes.us', trailingSlash:'always', integrations:[sitemap({ filter: (page) => !page.includes('/print/') && !page.includes('/recipe-category/wings-chicken/') })] });
