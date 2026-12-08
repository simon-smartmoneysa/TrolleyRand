function constantTimeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string') return false;
  let mismatch = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    mismatch |= (left.charCodeAt(i) || 0) ^ (right.charCodeAt(i) || 0);
  }
  return mismatch === 0;
}

function unauthorized() {
  return new Response('TrolleyRand staging is private. Sign in with the administrator credentials.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="TrolleyRand staging", charset="UTF-8"',
      'Cache-Control': 'no-store, private',
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow'
    }
  });
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const requestHost = (context.request.headers.get('Host') || url.host).split(':')[0].toLowerCase();

  // Hash-based preview deployments are separately protected by Cloudflare Access.
  // Only the stable staging hostname is protected by this temporary admin login.
  if (requestHost !== 'trolleyrand-staging.pages.dev') {
    return context.next();
  }

  const expectedUser = context.env.STAGING_ADMIN_USER;
  const expectedPassword = context.env.STAGING_ADMIN_PASSWORD;
  if (!expectedUser || !expectedPassword) {
    return new Response('Staging is locked because administrator credentials are not configured.', {
      status: 503,
      headers: {
        'Cache-Control': 'no-store, private',
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow'
      }
    });
  }

  const authorization = context.request.headers.get('Authorization') || '';
  if (!authorization.startsWith('Basic ')) return unauthorized();

  let decoded;
  try {
    decoded = atob(authorization.slice(6));
  } catch {
    return unauthorized();
  }

  const separator = decoded.indexOf(':');
  if (separator < 1) return unauthorized();
  const suppliedUser = decoded.slice(0, separator);
  const suppliedPassword = decoded.slice(separator + 1);
  if (!constantTimeEqual(suppliedUser, expectedUser) || !constantTimeEqual(suppliedPassword, expectedPassword)) {
    return unauthorized();
  }

  return context.next();
}
