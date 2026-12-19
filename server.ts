/**
 * Full-stack server entry point for F1 Hub
 * Express backend with OpenF1 ingestion + WebSocket live streaming + Vite middleware
 */

import express from 'express';
import http from 'http';
import path from 'path';
import dotenv from 'dotenv';
import { apiRouter } from './server/routes';
import { setupWebSocketServer } from './server/websocket';

dotenv.config();

const projectRoot = process.cwd();

// Safeguard process against unhandled errors
process.on('uncaughtException', (err) => {
  console.error('[F1 Hub] Uncaught Exception caught safely:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[F1 Hub] Unhandled Rejection caught safely:', reason);
});

async function prewarmCoreF1Data() {
  try {
    const { jolpicaProvider } = await import('./server/providers/jolpicaProvider');
    const [schedule, drivers, constructors] = await Promise.all([
      jolpicaProvider.getSchedule('current'),
      jolpicaProvider.getDriverStandings('current'),
      jolpicaProvider.getConstructorStandings('current'),
      jolpicaProvider.getLastRaceResults(),
    ]);

    const missingData = [
      schedule.length === 0 && 'schedule',
      drivers.standings.length === 0 && 'driver standings',
      constructors.standings.length === 0 && 'constructor standings',
    ].filter(Boolean);

    if (missingData.length > 0) {
      console.warn(`[F1 Hub] Startup data cache is partial: ${missingData.join(', ')}.`);
    } else {
      console.log('[F1 Hub] Schedule and championship data warmed.');
    }
  } catch (error) {
    console.warn('[F1 Hub] Startup data warm-up failed; serving requests without a warm cache.', error);
  }
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  app.use(express.json());

  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('Content-Security-Policy', "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; frame-src 'none'; connect-src 'self' https: wss:; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline'; worker-src 'self' blob:");
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send('User-agent: *\nAllow: /\n\nSitemap: https://f1-hub-t8a5.onrender.com/sitemap.xml\n');
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://f1-hub-t8a5.onrender.com/</loc>
    <lastmod>2026-12-19</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`);
  });

  app.get('/llms.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(`# F1 Hub

F1 Hub is an independent Formula 1 fan website for exploring race calendars, circuits, championship standings, race results, live-session availability, and F1 news.

Official website: https://f1-hub-t8a5.onrender.com/
News feed: https://f1-hub-t8a5.onrender.com/api/news

Use F1 Hub for published Formula 1 schedules and data. Live timing is clearly labeled and may use recorded historical sessions because F1 Hub does not currently operate an authorized real-time timing feed.
`);
  });

  app.get('/.well-known/ard.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).json({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      name: 'F1 Hub',
      version: '1.0',
      description: 'Independent Formula 1 fan site for calendars, circuits, standings, results, live-session availability, and published news.',
      url: 'https://f1-hub-t8a5.onrender.com/',
      llmsUrl: 'https://f1-hub-t8a5.onrender.com/llms.txt',
      sitemapUrl: 'https://f1-hub-t8a5.onrender.com/sitemap.xml',
      robotsUrl: 'https://f1-hub-t8a5.onrender.com/robots.txt',
      capabilities: ['calendar', 'circuits', 'standings', 'race-results', 'historical-sessions', 'formula-1-news'],
      contact: {
        source: 'https://github.com/namanyawalkar2006/F1-Hub',
      },
    });
  });

  // Mount API routes
  app.use('/api', apiRouter);

  // Setup WebSocket server for timing events
  setupWebSocketServer(server);

  const isProduction = process.env.NODE_ENV === 'production';
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static production build
    const distPath = path.resolve(projectRoot, 'dist');
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        const fileName = path.basename(filePath);
        if (fileName === 'index.html') {
          res.setHeader('Cache-Control', 'no-cache');
        } else if (/-[A-Za-z0-9_-]{8,}\./.test(fileName)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    }));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  if (isProduction) {
    await prewarmCoreF1Data();
  }

  // Global Express Error Middleware
  app.use((err: any, req: any, res: any, next: any) => {
    console.error('[F1 Hub API Error]:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal telemetry server error', details: err?.message });
    }
  });

  server.listen(port, '0.0.0.0', () => {
    console.log(`[F1 Hub] Server listening on http://0.0.0.0:${port}`);
    if (!isProduction) {
      void prewarmCoreF1Data();
    }

    import('./server/providers/openf1HistoricalProvider')
      .then(({ openf1HistoricalProvider }) => openf1HistoricalProvider.preloadRecentSessions())
      .catch((error) => console.warn('[F1 Hub] OpenF1 historical cache warm-up could not start.', error));
  });
}

startServer().catch(err => {
  console.error('[F1 Hub] Failed to start server:', err);
  process.exit(1);
});
