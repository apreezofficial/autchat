import type { FastifyRequest } from 'fastify';

export const authClientIpHeader = 'x-autchat-client-ip';

export function authHeaders(request: FastifyRequest): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(request.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((entry) => headers.append(key, entry));
    else headers.set(key, value);
  }
  // Only use Fastify's resolved address, never a client-supplied IP header.
  headers.set(authClientIpHeader, request.ip);
  return headers;
}
