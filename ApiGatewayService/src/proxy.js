const JSON_HEADERS = { 'Content-Type': 'application/json' };

function buildError(status, message, code, requestId, details) {
  return {
    status,
    body: {
      success: false,
      message,
      code,
      requestId,
      ...(details ? { details } : {}),
    },
  };
}

async function proxyJson(req, res, targetUrl, method) {
  const requestId = req.requestId;
  const timeoutMs = Number(process.env.UPSTREAM_TIMEOUT_MS || 8000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method,
      headers: JSON_HEADERS,
      body: ['POST', 'PUT', 'PATCH'].includes(method) ? JSON.stringify(req.body ?? {}) : undefined,
      signal: controller.signal,
    });

    const raw = await upstreamResponse.text();
    const type = upstreamResponse.headers.get('content-type') ?? 'application/json';

    res.status(upstreamResponse.status);
    res.setHeader('x-request-id', requestId);
    res.setHeader('content-type', type);
    res.send(raw);
  } catch (error) {
    const isTimeout = error?.name === 'AbortError';
    const payload = isTimeout
      ? buildError(504, 'Upstream timeout', 'UPSTREAM_TIMEOUT', requestId)
      : buildError(502, 'Upstream request failed', 'UPSTREAM_ERROR', requestId, error?.message);

    res.status(payload.status).json(payload.body);
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { proxyJson };
