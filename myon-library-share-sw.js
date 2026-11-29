/* The share target keeps selected bytes on this device until MyON uploads them. */
(() => {
  'use strict';
  const storage = 'myon-pending-library-shares-v1';
  const item = /^\/myon-pending-share\/([0-9a-f-]{36})(?:\/(\d{1,2}))?$/iu;
  const megabyte = 1024 * 1024;
  const cutoff = 30 * 60 * 1000;
  const origin = self.location.origin;

  const redirect = (id) => Response.redirect(new URL('/#files//share-files%3A' + id, origin), 303);
  const key = (id, index) => new URL('/myon-pending-share/' + id + (index === undefined ? '' : '/' + index), origin);
  const unavailable = () => new Response(null, {status:404, headers:{'Cache-Control':'no-store'}});

  const remove = async (cache, id) => {
    const prefix = key(id).href;
    const keys = await cache.keys();
    await Promise.all(keys.filter(request => request.url === prefix || request.url.startsWith(prefix + '/'))
      .map(request => cache.delete(request)));
  };
  const prune = async (cache) => {
    const keys = await cache.keys();
    const live = [];
    for (const request of keys) {
      const match = item.exec(new URL(request.url).pathname);
      if (!match || match[2] !== undefined) continue;
      const headers = (await cache.match(request))?.headers;
      const timestamp = Number(headers?.get('X-Myon-Created') || 0);
      if (!timestamp || Date.now() - timestamp > cutoff) await remove(cache, match[1]);
      else live.push([match[1], timestamp]);
    }
    return live;
  };
  let receiving = Promise.resolve();
  async function receive(request, device) {
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > 51 * megabyte) return redirect('size');
    let id;
    let cache;
    try {
      const form = await request.formData();
      const files = form.getAll('files');
      if (!files.length || files.length > 12 || files.some(file => !(file instanceof File) || !file.size)) {
        return redirect('files');
      }
      if (files.some(file => file.size > 25 * megabyte) ||
          files.reduce((sum, file) => sum + file.size, 0) > 50 * megabyte) return redirect('size');
      cache = await caches.open(storage);
      const live = (await prune(cache)).sort((a, b) => a[1] - b[1]);
      // Keep the active and a few recent entries while Google sign-in is completing.
      for (const [old] of live.slice(0, Math.max(0, live.length - 2))) await remove(cache, old);
      id = crypto.randomUUID();
      const created = Date.now();
      const manifest = files.map((file, index) => ({
        index,
        name:file.name.toWellFormed().replace(/[\u0000-\u001f\u007f/\\]/g, '_').slice(0, 180) || '공유한 파일',
        mime:/^[\w.+-]+\/[\w.+-]+$/u.test(file.type) ? file.type : 'application/octet-stream',
        size:file.size
      }));
      for (const entry of manifest) {
        await cache.put(key(id, entry.index), new Response(files[entry.index], {
          headers:{
            'Content-Type':'application/octet-stream','Cache-Control':'no-store',
            'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"
          }
        }));
      }
      await cache.put(key(id), new Response(JSON.stringify(manifest), {
        headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Myon-Created':String(created)}
      }));
      return device ? new Response(JSON.stringify({id}), {headers:{'Content-Type':'application/json','Cache-Control':'no-store'}}) : redirect(id);
    } catch {
      if (id && cache) await remove(cache, id).catch(() => {});
      return redirect('storage');
    }
  }
  async function access(request, id, index) {
    const cache = await caches.open(storage);
    const manifest = await cache.match(key(id));
    const created = Number(manifest?.headers.get('X-Myon-Created') || 0);
    if (!created || Date.now() - created > cutoff) {
      if (manifest) await remove(cache, id);
      return unavailable();
    }
    if (request.method === 'DELETE' && index === undefined) {
      await remove(cache, id);
      return new Response(null, {status:204});
    }
    if (request.method !== 'GET') return unavailable();
    return index === undefined ? manifest : await cache.match(key(id, Number(index))) || unavailable();
  }
  self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (url.origin !== origin) return;
    if (url.pathname === '/myon-share-files' && request.method === 'POST') {
      const device = url.searchParams.get('device') === '1';
      if (device && request.headers.get('X-Myon-Share') !== '1') { event.respondWith(unavailable()); return; }
      const job = receiving.then(() => receive(request, device));
      receiving = job.catch(() => {});
      event.respondWith(job);
      return;
    }
    const match = item.exec(url.pathname);
    if (!match) return;
    event.respondWith(request.headers.get('X-Myon-Share') === '1' && request.destination === ''
      ? access(request, match[1], match[2]).catch(unavailable) : unavailable());
  });
})();
