"use strict";

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {};
  }

  const target = typeof payload.url === "string" && payload.url.startsWith("/") ? payload.url : "/resultats";
  const tag = payload.tag === "af-pro-recap-hebdo" ? payload.tag : "af-pro-rappel-entrainement";
  event.waitUntil(self.registration.showNotification(payload.title || "MyCadet", {
    body: payload.body || "Une petite séance Pilotest t’attend.",
    icon: "/icones/af-pro-light-v3-180.png",
    badge: "/icones/af-pro-light-v3-64.png",
    tag,
    data: { target },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data && typeof event.notification.data.target === "string"
    ? event.notification.data.target
    : "/resultats";
  const destination = new URL(target, self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
    const client = clients.find((candidate) => new URL(candidate.url).origin === self.location.origin);
    if (client) return client.navigate(destination).then(() => client.focus());
    return self.clients.openWindow(destination);
  }));
});
