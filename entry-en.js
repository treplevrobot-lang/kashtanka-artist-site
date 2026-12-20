(function () {
  const url = new URL(window.location.href);
  if (url.hash==="#press"||url.hash==="#announcements") {
    window.location.replace("./press/"+url.hash);
    return;
  }
  const fragment = new URLSearchParams(url.hash.slice(1));
  const telegramParameters = [
    "tgWebAppData",
    "tgWebAppVersion",
    "tgWebAppPlatform",
    "tgWebAppStartParam",
  ];
  const telegramLaunch = telegramParameters.some(
    (name) => fragment.has(name) || url.searchParams.has(name),
  );
  if (telegramLaunch || url.searchParams.has("scene") || url.searchParams.has("startapp") || url.searchParams.has("view")) {
    window.location.replace("../simulator-en.html" + url.search + url.hash);
  }
})();
