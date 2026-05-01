const test = require('node:test');
const assert = require('node:assert/strict');
const { proxyJson } = require('../src/proxy');

function createRes() {
  return {
    code: null,
    headers: {},
    body: null,
    status(code) {
      this.code = code;
      return this;
    },
    setHeader(key, value) {
      this.headers[key.toLowerCase()] = value;
    },
    send(payload) {
      this.body = payload;
    },
    json(payload) {
      this.body = payload;
    },
  };
}

test('proxyJson forwards upstream status and body', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => new Response(JSON.stringify({ ok: true }), { status: 201, headers: { 'content-type': 'application/json' } });

  const req = { requestId: 'r1', body: { a: 1 } };
  const res = createRes();

  await proxyJson(req, res, 'http://svc/path', 'POST');

  assert.equal(res.code, 201);
  assert.equal(res.headers['x-request-id'], 'r1');
  assert.match(res.body, /ok/);
  global.fetch = originalFetch;
});

test('proxyJson maps abort to timeout error', async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => {
    const error = new Error('aborted');
    error.name = 'AbortError';
    throw error;
  };

  const req = { requestId: 'r2', body: {} };
  const res = createRes();

  await proxyJson(req, res, 'http://svc/path', 'GET');

  assert.equal(res.code, 504);
  assert.equal(res.body.code, 'UPSTREAM_TIMEOUT');
  assert.equal(res.body.requestId, 'r2');
  global.fetch = originalFetch;
});
