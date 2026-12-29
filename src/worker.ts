import { onRequestGet, onRequestPost } from '../functions/api/frete';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsBinding;
  SUPERFRETE_TOKEN?: string;
  SUPERFRETE_FROM_CEP?: string;
  SUPERFRETE_ENV?: 'production' | 'sandbox';
  SUPERFRETE_CONTACT_EMAIL?: string;
  SUPERFRETE_INSURANCE?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '') || '/';

    if (path === '/api/frete') {
      if (request.method === 'POST') {
        return onRequestPost({ request, env });
      }
      if (request.method === 'GET') {
        return onRequestGet();
      }
      return new Response(
        JSON.stringify({ ok: false, error: 'Use POST /api/frete com { cep, items }.' }),
        {
          status: 405,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            Allow: 'POST, GET',
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    return env.ASSETS.fetch(request);
  },
};
