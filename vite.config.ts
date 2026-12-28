import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

interface StaticSeoRoute {
  fileName: string;
  url: string;
  title: string;
  description: string;
  breadcrumbName: string;
  serviceName: string;
}

const STATIC_SEO_ROUTES: StaticSeoRoute[] = [
  {
    fileName: 'soporte-tecnico.html',
    url: 'https://podervirtual.com/soporte-tecnico',
    title: 'Soporte Técnico Computacional y Remoto – Poder Virtual',
    description:
      'Optimización de PC y notebooks, eliminación de virus, respaldo seguro, asistencia en línea en todo Chile y atención presencial para empresas en Antofagasta.',
    breadcrumbName: 'Soporte Técnico',
    serviceName: 'Soporte Técnico Computacional y Remoto',
  },
  {
    fileName: 'desarrollo-web.html',
    url: 'https://podervirtual.com/desarrollo-web',
    title: 'Desarrollo Web Profesional y Menús QR – Poder Virtual',
    description:
      'Sitios corporativos y para PyMEs 100% responsivos, cartas interactivas QR y NFC para restaurantes, dominio, hosting SSD y seguridad SSL incluidos.',
    breadcrumbName: 'Desarrollo Web',
    serviceName: 'Desarrollo Web Profesional y Menús QR',
  },
];

function generateStaticSeoPagesPlugin(): Plugin {
  return {
    name: 'generate-static-seo-pages',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve('dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const baseHtml = fs.readFileSync(indexPath, 'utf-8');

      for (const route of STATIC_SEO_ROUTES) {
        const routeJsonLd = JSON.stringify(
          {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebPage',
                '@id': `${route.url}#webpage`,
                url: route.url,
                name: route.title,
                description: route.description,
                inLanguage: 'es-CL',
                isPartOf: {'@id': 'https://podervirtual.com/#website'},
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  {
                    '@type': 'ListItem',
                    position: 1,
                    name: 'Poder Virtual',
                    item: 'https://podervirtual.com/',
                  },
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: route.breadcrumbName,
                    item: route.url,
                  },
                ],
              },
              {
                '@type': 'Service',
                name: route.serviceName,
                description: route.description,
                url: route.url,
                provider: {
                  '@type': 'ProfessionalService',
                  name: 'Poder Virtual',
                  url: 'https://podervirtual.com/',
                  telephone: '+56987676879',
                  email: 'contacto@podervirtual.com',
                },
                areaServed: [
                  {'@type': 'City', name: 'Antofagasta'},
                  {'@type': 'Country', name: 'Chile'},
                ],
              },
            ],
          },
          null,
          2,
        );

        let html = baseHtml
          .replace(/<title>[^<]*<\/title>/, `<title>${route.title}</title>`)
          .replace(
            /<meta name="description" content="[^"]*"\s*\/>/,
            `<meta name="description" content="${route.description}" />`,
          )
          .replace(
            /<link rel="canonical" href="[^"]*"\s*\/>/,
            `<link rel="canonical" href="${route.url}" />`,
          )
          .replace(
            /<meta property="og:title" content="[^"]*"\s*\/>/,
            `<meta property="og:title" content="${route.title}" />`,
          )
          .replace(
            /<meta property="og:description" content="[^"]*"\s*\/>/,
            `<meta property="og:description" content="${route.description}" />`,
          )
          .replace(
            /<meta property="og:url" content="[^"]*"\s*\/>/,
            `<meta property="og:url" content="${route.url}" />`,
          )
          .replace(
            /<meta name="twitter:title" content="[^"]*"\s*\/>/,
            `<meta name="twitter:title" content="${route.title}" />`,
          )
          .replace(
            /<meta name="twitter:description" content="[^"]*"\s*\/>/,
            `<meta name="twitter:description" content="${route.description}" />`,
          )
          .replace(
            /<meta itemprop="name" content="[^"]*"\s*\/>/,
            `<meta itemprop="name" content="${route.title}" />`,
          )
          .replace(
            /<meta itemprop="description" content="[^"]*"\s*\/>/,
            `<meta itemprop="description" content="${route.description}" />`,
          )
          .replace(
            /<script type="application\/ld\+json" id="ld-json-seo">[\s\S]*?<\/script>/,
            `<script type="application/ld+json" id="ld-json-seo">\n${routeJsonLd}\n    </script>`,
          );

        fs.writeFileSync(path.join(distDir, route.fileName), html, 'utf-8');
      }
    },
  };
}

const appBuildId = String(Date.now());

export default defineConfig(() => {
  return {
    base: '/',
    define: {
      __APP_BUILD_ID__: JSON.stringify(appBuildId),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'version-manifest-plugin',
        configureServer(server) {
          server.middlewares.use('/version.json', (_req, res) => {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.end(JSON.stringify({ buildId: appBuildId }));
          });
        },
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'version.json',
            source: JSON.stringify({ buildId: appBuildId }),
          });
        },
      },
      generateStaticSeoPagesPlugin(),
    ],
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
