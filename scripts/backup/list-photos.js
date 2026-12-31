/* Yalnızca yedek alınırken yerelde çalışıyor: fotoğraf kovasının dosya listesi. */
export default {
  async fetch(_request, env) {
    const files = [];
    let cursor;
    do {
      const page = await env.PHOTOS.list({ cursor });
      for (const o of page.objects) files.push({ key: o.key, size: o.size, etag: o.etag });
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
    return Response.json(files);
  },
};
