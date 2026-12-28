interface Env {
  SUPERFRETE_TOKEN?: string;
  SUPERFRETE_FROM_CEP?: string;
  SUPERFRETE_ENV?: 'production' | 'sandbox';
  SUPERFRETE_CONTACT_EMAIL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface CartItemInput {
  qty?: number;
  productType?: string;
  weight?: number;
  height?: number;
  width?: number;
  length?: number;
}

interface SuperFreteService {
  id: number | string;
  name: string;
  price?: number | string;
  custom_price?: number | string;
  delivery_time?: number;
  custom_delivery_time?: number;
  error?: string;
  company?: {
    name?: string;
    picture?: string;
  };
}

const DEFAULT_FROM_CEP = '13140344'; // Av. Brasília, 665 — Paulínia/SP
const DEFAULT_CONTACT_EMAIL = 'institutomusicel@gmail.com';
const DEFAULT_ITEM_WEIGHT_KG = 0.35;
const DEFAULT_ITEM_HEIGHT_CM = 2;
const DEFAULT_ITEM_WIDTH_CM = 22;
const DEFAULT_ITEM_LENGTH_CM = 30;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function digitsOnly(value: unknown): string {
  return String(value ?? '').replace(/\D/g, '');
}

function computePackage(items: CartItemInput[]) {
  const physicalItems = items.filter((item) => item?.productType !== 'digital');
  if (physicalItems.length === 0) {
    return null;
  }

  let totalWeight = 0;
  let totalHeight = 0;
  let maxWidth = DEFAULT_ITEM_WIDTH_CM;
  let maxLength = DEFAULT_ITEM_LENGTH_CM;

  for (const item of physicalItems) {
    const qty = Math.max(1, Math.min(50, Math.floor(Number(item.qty) || 1)));
    const w = Number(item.weight) > 0 ? Number(item.weight) : DEFAULT_ITEM_WEIGHT_KG;
    const h = Number(item.height) > 0 ? Number(item.height) : DEFAULT_ITEM_HEIGHT_CM;
    const wi = Number(item.width) > 0 ? Number(item.width) : DEFAULT_ITEM_WIDTH_CM;
    const l = Number(item.length) > 0 ? Number(item.length) : DEFAULT_ITEM_LENGTH_CM;

    totalWeight += w * qty;
    totalHeight += h * qty;
    if (wi > maxWidth) maxWidth = wi;
    if (l > maxLength) maxLength = l;
  }

  // Limites seguros exigidos pelos Correios (caixa mínima e máxima)
  return {
    weight: Number(Math.max(0.1, Math.min(30, totalWeight)).toFixed(2)),
    height: Math.max(1, Math.min(100, Math.ceil(totalHeight))),
    width: Math.max(11, Math.min(100, Math.ceil(maxWidth))),
    length: Math.max(16, Math.min(100, Math.ceil(maxLength))),
  };
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  let payload: { cep?: string; items?: CartItemInput[]; package?: CartItemInput };
  try {
    payload = (await request.json()) as {
      cep?: string;
      items?: CartItemInput[];
      package?: CartItemInput;
    };
  } catch {
    return jsonResponse({ ok: false, error: 'Requisição inválida.' }, 400);
  }

  const toCep = digitsOnly(payload?.cep);
  if (toCep.length !== 8) {
    return jsonResponse(
      { ok: false, error: 'Informe um CEP válido com 8 dígitos.' },
      400
    );
  }

  const items = Array.isArray(payload?.items)
    ? payload.items
    : [{ productType: 'physical', qty: 1, ...(payload?.package || {}) }];

  const pkg = computePackage(items);
  if (!pkg) {
    return jsonResponse({
      ok: true,
      digitalOnly: true,
      options: [],
    });
  }

  const token = env.SUPERFRETE_TOKEN?.trim();
  if (!token) {
    return jsonResponse(
      {
        ok: false,
        code: 'NOT_CONFIGURED',
        error:
          'Cálculo automático aguardando configuração do token SuperFrete. Finalize pelo WhatsApp para cotarmos o frete.',
      },
      503
    );
  }

  const fromCep = digitsOnly(env.SUPERFRETE_FROM_CEP) || DEFAULT_FROM_CEP;
  const contactEmail = env.SUPERFRETE_CONTACT_EMAIL?.trim() || DEFAULT_CONTACT_EMAIL;
  const baseUrl =
    env.SUPERFRETE_ENV === 'sandbox'
      ? 'https://sandbox.superfrete.com'
      : 'https://api.superfrete.com';

  try {
    const sfRes = await fetch(`${baseUrl}/api/v0/calculator`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': `InstitutoMusicel/1.0 (${contactEmail})`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        from: { postal_code: fromCep },
        to: { postal_code: toCep },
        services: '1,2,17', // 1=SEDEX, 2=PAC, 17=Mini Envios
        package: pkg,
      }),
    });

    if (!sfRes.ok) {
      const detail = await sfRes.text();
      console.error('SuperFrete error:', sfRes.status, detail);
      return jsonResponse(
        {
          ok: false,
          error: 'Não foi possível consultar os Correios agora. Tente novamente ou finalize pelo WhatsApp.',
        },
        502
      );
    }

    const raw = (await sfRes.json()) as SuperFreteService[] | { error?: string };
    if (!Array.isArray(raw)) {
      return jsonResponse(
        { ok: false, error: raw?.error || 'Resposta inesperada da SuperFrete.' },
        502
      );
    }

    const options = raw
      .filter((s) => !s.error && Number(s.price ?? s.custom_price ?? 0) > 0)
      .map((s) => ({
        id: String(s.id),
        name: s.name,
        company: s.company?.name || 'Correios',
        price: Number(Number(s.price ?? s.custom_price).toFixed(2)),
        days: Number(s.delivery_time ?? s.custom_delivery_time ?? 0),
      }))
      .sort((a, b) => a.price - b.price);

    if (options.length === 0) {
      return jsonResponse(
        {
          ok: false,
          error: 'Nenhuma modalidade dos Correios disponível para este CEP/pacote. Consulte pelo WhatsApp.',
        },
        200
      );
    }

    return jsonResponse({
      ok: true,
      fromCep,
      toCep,
      package: pkg,
      options,
    });
  } catch (err) {
    console.error('SuperFrete fetch failed:', err);
    return jsonResponse(
      { ok: false, error: 'Falha de comunicação com os Correios. Tente novamente em instantes.' },
      502
    );
  }
}

export async function onRequestGet(): Promise<Response> {
  return jsonResponse({ ok: false, error: 'Use POST /api/frete com { cep, items }.' }, 405);
}
