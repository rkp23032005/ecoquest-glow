// Service Worker for Push Notifications
const CACHE_NAME = "ecoquest-v1";
const urlsToCache = [
  "/",
  "/static/js/bundle.js",
  "/static/css/main.css",
  "/icon-192x192.png",
  "/badge-72x72.png",
];

// Install event
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache)));
});

// Fetch event
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Return cached version or fetch from network
      return response || fetch(event.request);
    })
  );
});

// Push event
self.addEventListener("push", (event) => {
  const options = {
    body: "Your daily water conservation challenge awaits!",
    icon: "/icon-192x192.png",
    badge: "/badge-72x72.png",
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: "2",
    },
    actions: [
      {
        action: "explore",
        title: "Start Challenge",
        icon: "/images/checkmark.png",
      },
      {
        action: "close",
        title: "Close notification",
        icon: "/images/xmark.png",
      },
    ],
  };

  if (event.data) {
    const data = event.data.json();
    options.body = data.body || options.body;
    options.data.url = data.url || "/challenges/water-conservation";
  }

  event.waitUntil(self.registration.showNotification("EcoQuest Glow", options));
});

// Notification click event
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "explore") {
    // Open the app and navigate to challenge
    event.waitUntil(
      clients.openWindow(event.notification.data.url || "/challenges/water-conservation")
    );
  } else if (event.action === "close") {
    // Just close the notification
    return;
  } else {
    // Default action - open the app
    event.waitUntil(clients.openWindow("/"));
  }
});

// Background sync for offline task completion
self.addEventListener("sync", (event) => {
  if (event.tag === "background-sync") {
    event.waitUntil(doBackgroundSync());
  }
});

function doBackgroundSync() {
  // Sync offline task completions when back online
  return fetch("/api/sync-offline-tasks", {
    method: "POST",
    body: JSON.stringify(getOfflineData()),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function getOfflineData() {
  // Get offline task data from IndexedDB or localStorage
  return JSON.parse(localStorage.getItem("offlineTasks") || "[]");
}
