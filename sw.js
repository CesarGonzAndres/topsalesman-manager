// Service worker de TopPerforma: recibe los avisos (push) y abre la app cuando la persona toca uno.
// A propósito NO guarda páginas ni datos en caché: así nadie ve una versión vieja tras una actualización, y no se queda información en el teléfono.
// Por eso la app no funciona sin conexión.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = {}; }
  // Texto genérico: el servidor nunca manda nombres ni cifras, y aquí tampoco se agregan.
  const title = String(d.title || "TopPerforma").slice(0, 60);
  event.waitUntil(self.registration.showNotification(title, {
    body: String(d.body || "Tienes algo pendiente.").slice(0, 120),
    tag: d.tag || "topsalesman",       // una notificación por tipo: no se apilan
    renotify: false,
    icon: "icons/icon-192.png",
    badge: "icons/badge-96.png",
    data: { url: typeof d.url === "string" && d.url.startsWith("/") ? d.url : "/" }
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const scope = self.registration.scope; // termina en "/"
  const path = ((event.notification.data && event.notification.data.url) || "/").replace(/^\//, "");
  // En la demo pública la app usa rutas con # (no hay servidor que responda a cada ruta).
  const hash = new URL(self.location.href).searchParams.get("hash") === "1";
  const url = hash ? scope + "#/" + path : new URL(path, scope).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const mine = all.find((c) => c.url.startsWith(scope));
    if (mine) { await mine.focus(); if ("navigate" in mine) { try { await mine.navigate(url); } catch { /* otro origen */ } } return; }
    await self.clients.openWindow(url);
  })());
});
