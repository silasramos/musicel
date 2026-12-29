interface Env {
  SUPERFRETE_TOKEN?: string;
  SUPERFRETE_FROM_CEP?: string;
  SUPERFRETE_ENV?: 'production' | 'sandbox';
  SUPERFRETE_CONTACT_EMAIL?: string;
  SUPERFRETE_INSURANCE?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface CartItemInput {
  qty?: number;
  price?: number;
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
  has_error?: boolean;
  available?: boolean;
  status?: string;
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

function parsePrice(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const cleaned = value.trim().replace(/[^\d.,-]/g, '');
    if (!cleaned) return 0;
    const normalized =
      cleaned.includes(',') && cleaned.includes('.')
        ? cleaned.replace(/\./g, '').replace(',', '.')
        : cleaned.replace(',', '.');
    const num = Number(normalized);
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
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
  let hasCustomWidth = false;
  let hasCustomLength = false;
  let insuredValue = 0;

  for (const item of physicalItems) {
    const qty = Math.max(1, Math.min(50, Math.floor(Number(item.qty) || 1)));
    const w = Number(item.weight) > 0 ? Number(item.weight) : DEFAULT_ITEM_WEIGHT_KG;
    const h = Number(item.height) > 0 ? Number(item.height) : DEFAULT_ITEM_HEIGHT_CM;
    const hasWi = Number(item.width) > 0;
    const hasL = Number(item.length) > 0;
    const wi = hasWi ? Number(item.width) : DEFAULT_ITEM_WIDTH_CM;
    const l = hasL ? Number(item.length) : DEFAULT_ITEM_LENGTH_CM;

    totalWeight += w * qty;
    totalHeight += h * qty;
    if (hasWi) {
      maxWidth = hasCustomWidth ? Math.max(maxWidth, wi) : wi;
      hasCustomWidth = true;
    } else if (!hasCustomWidth && wi > maxWidth) {
      maxWidth = wi;
    }
    if (hasL) {
      maxLength = hasCustomLength ? Math.max(maxLength, l) : l;
      hasCustomLength = true;
    } else if (!hasCustomLength && l > maxLength) {
      maxLength = l;
    }
    if (Number(item.price) > 0) {
      insuredValue += Number(item.price) * qty;
    }
  }

  // Limites seguros exigidos pelos Correios (caixa mínima e máxima)
  return {
    pkg: {
      weight: Number(Math.max(0.1, Math.min(30, totalWeight)).toFixed(2)),
      height: Math.max(1, Math.min(100, Math.ceil(totalHeight))),
      width: Math.max(11, Math.min(100, Math.ceil(maxWidth))),
      length: Math.max(16, Math.min(100, Math.ceil(maxLength))),
    },
    insuredValue: Number(insuredValue.toFixed(2)),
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

  const computed = computePackage(items);
  if (!computed) {
    return jsonResponse({
      ok: true,
      digitalOnly: true,
      options: [],
    });
  }
  const { pkg, insuredValue } = computed;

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

  const useInsurance = env.SUPERFRETE_INSURANCE?.trim().toLowerCase() === 'true' && insuredValue > 0;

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
        services: '1,2,3,17,31', // 1=PAC, 2=SEDEX, 3=Jadlog, 17=Mini Envios, 31=Loggi
        ...(useInsurance ? { options: { insurance_value: insuredValue, own_hand: false, receipt: false } } : {}),
        package: pkg,
      }),
    });

    if (!sfRes.ok) {
      const detail = await sfRes.text();
      console.error('SuperFrete error:', sfRes.status, detail);
      return jsonResponse(
        {
          ok: false,
          error: 'Não foi possível consultar o frete agora. Tente novamente ou finalize pelo WhatsApp.',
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
      .map((s) => {
        const priceVal = parsePrice(s.price) || parsePrice(s.custom_price);
        const daysVal = Number(s.delivery_time ?? s.custom_delivery_time ?? 0);
        const companyName = s.company?.name?.trim() || 'Correios';
        const serviceName = String(s.name || '').trim();
        const statusStr = String(s.status || '').trim().toLowerCase();
        const hasStatusError =
          statusStr === 'unavailable' || statusStr === 'error' || statusStr === 'disabled';
        const displayName =
          serviceName && !serviceName.toLowerCase().startsWith(companyName.toLowerCase())
            ? `${companyName} – ${serviceName}`
            : serviceName || companyName;
        return {
          invalid:
            Boolean(s.error) ||
            s.has_error === true ||
            s.available === false ||
            hasStatusError ||
            priceVal <= 0 ||
            !serviceName,
          id: String(s.id),
          name: serviceName,
          company: companyName,
          displayName,
          price: Number(priceVal.toFixed(2)),
          days: Number.isFinite(daysVal) && daysVal > 0 ? daysVal : 0,
        };
      })
      .filter((s) => !s.invalid)
      .map(({ invalid: _inv, ...rest }) => rest)
      .sort((a, b) => a.price - b.price);

    if (options.length === 0) {
      return jsonResponse(
        {
          ok: false,
          error: 'Nenhuma transportadora disponível para este CEP/pacote. Consulte pelo WhatsApp.',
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
      { ok: false, error: 'Falha de comunicação ao consultar o frete. Tente novamente em instantes.' },
      502
    );
  }
}

export async function onRequestGet(): Promise<Response> {
  return jsonResponse({ ok: false, error: 'Use POST /api/frete com { cep, items }.' }, 405);
}
