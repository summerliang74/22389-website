import { downloadHeaders, downloadPath, fileSize, parts } from './src/decodeCad.js';

async function streamCad(assets, url, writable) {
  try {
    for (const path of parts) {
      const part = await assets.fetch(new URL(path, url).href);
      if (!part.ok || part.headers.get('Content-Type')?.includes('text/html')) {
        throw new Error(`Missing CAD file part ${path}`);
      }
      await part.body.pipeTo(writable, { preventClose: true });
    }
    await writable.close();
  } catch (error) {
    await writable.abort(error);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hostname = request.headers.get('host')?.split(':', 1)[0].toLowerCase() || url.hostname;
    let shouldRedirect = false;

    if (hostname === '22389-ae86.com') {
      url.hostname = 'www.22389-ae86.com';
      shouldRedirect = true;
    }

    if (url.pathname === '/index.html') {
      url.pathname = '/';
      shouldRedirect = true;
    } else if (url.pathname.endsWith('.html')) {
      url.pathname = url.pathname.slice(0, -5);
      shouldRedirect = true;
    }

    if (shouldRedirect) return Response.redirect(url.toString(), 308);
    if (url.pathname === downloadPath) {
      if (request.method === 'HEAD') return new Response(null, { headers: downloadHeaders });
      if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
      const { readable, writable } = new FixedLengthStream(fileSize);
      streamCad(env.ASSETS, url, writable);
      return new Response(readable, { headers: downloadHeaders });
    }
    return env.ASSETS.fetch(request);
  }
};
