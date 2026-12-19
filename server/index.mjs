export { UniPulseHub } from './unipulse-hub.mjs';
import { unipulse } from './unipulse-routes.mjs';

const UNIPULSE_DOCUMENTS = new Set(['/unipulse', '/unipulse/', '/unipulse/index.html', '/unipulse/admin', '/unipulse/admin/', '/unipulse/admin/index.html']);
const UNIPULSE_POLICY = [
 'default-src \'self\'',
 'script-src \'self\' https://unpkg.com',
 'style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com https://unpkg.com',
 'font-src \'self\' https://fonts.gstatic.com',
 'img-src \'self\' data: blob: https://tiles.openfreemap.org',
 'connect-src \'self\' https://tiles.openfreemap.org https://routing.openstreetmap.de',
 'frame-src https://visit360.upt.ro',
 'worker-src \'self\' blob:',
 'object-src \'none\'',
 'frame-ancestors \'self\'',
 'base-uri \'self\'',
 'form-action \'self\''
].join('; ');

async function serveUniPulse(request, assets) {
 const asset = await assets.fetch(request);
 const response = new Response(asset.body, asset);
 response.headers.set('Content-Security-Policy', UNIPULSE_POLICY);
 response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
 if (new URL(request.url).pathname.startsWith('/unipulse/admin')) {
  // Panoul admin: nu se indexează, nu se păstrează în cache și nu se încadrează în alte pagini.
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'no-referrer');
 }
 return response;
}


export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/unipulse/')) return unipulse(request, env, url);
    if (url.pathname === '/') return Response.redirect(new URL('/unipulse/', url), 302);
    if (UNIPULSE_DOCUMENTS.has(url.pathname)) return serveUniPulse(request, env.ASSETS);
    return env.ASSETS.fetch(request);
  }
};
