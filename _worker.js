const MAX_BODY = 1100000;
const privacy = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'",
};

function fail(status, allow) {
  return new Response(null, {status, headers: {...privacy, ...(allow ? {Allow: "POST"} : {})}});
}

async function onRequest({request}) {
  const host = new URL(request.url).hostname;
  if (host !== "www.quotegoapp.pl" && host !== "quotegoapp.pl" && !host.endsWith(".quotego.pages.dev")) return fail(404);
  if (request.method !== "POST") return fail(405, true);
  if (request.headers.get("Origin") !== new URL(request.url).origin) return fail(403);
  if (!/^text\/plain(?:\s*;|$)/i.test(request.headers.get("Content-Type") || "")) return fail(415);
  if (Number(request.headers.get("Content-Length")) > MAX_BODY || !request.body) return fail(413);
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", {fatal:true});
  let size = 0, body = "";
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY) {
        await reader.cancel();
        return fail(413);
      }
      body += decoder.decode(value,{stream:true});
    }
    body += decoder.decode();
    const m = /^pdf=([A-Za-z0-9_-]+)\r?\n$/.exec(body);
    if (!m) return fail(400);
    const binary = atob(m[1].replace(/-/g,"+").replace(/_/g,"/"));
    if (!/^%PDF-1\.[0-7][\r\n]/.test(binary.slice(0,12)) ||
        !/%%EOF[\r\n]*$/.test(binary.slice(-20))) return fail(400);
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return new Response(bytes, {headers:{
      ...privacy,
      "Content-Type":"application/pdf",
      "Content-Disposition":'attachment; filename="Wycena-kostka-brukowa.pdf"',
      "Content-Length":String(bytes.length),
    }});
  } catch {
    return fail(400);
  }
}

export default { async fetch(request, env) { if (new URL(request.url).pathname === "/pobierz-wycene-pdf") return onRequest({request}); return env.ASSETS.fetch(request); } };
