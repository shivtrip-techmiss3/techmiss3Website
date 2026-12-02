(() => {
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  // Set to the verified HTTPS registration URL when the hosted funnel is ready.
  const hostedRegistrationURL = "";
  let hosted;
  if (!local) {
    try { hosted = new URL(hostedRegistrationURL); } catch { return; }
    const host = hosted.hostname.toLowerCase();
    if (hosted.protocol !== "https:" || hosted.username || hosted.password || hosted.hash ||
        host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") ||
        /^[\d.]+$/.test(host) || host.includes(":")) return;
  }
  const destination = local ? "http://localhost:5173/register/pointscheduler" : hosted.href;
  const fields = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  function registrationURL(link) {
    const next = new URL(destination);
    for (const key of fields) {
      const value = link?.searchParams.get(key) ?? new URLSearchParams(location.search).get(key);
      if (value && /^[a-z0-9][a-z0-9 ._+~-]{0,79}$/i.test(value)) next.searchParams.set(key, value);
    }
    return next.href;
  }
  if (location.pathname.endsWith("/register.html")) {
    location.replace(registrationURL());
    return;
  }
  for (const anchor of document.querySelectorAll("a[href]")) {
    const link = new URL(anchor.href);
    if (link.origin === location.origin && link.pathname.endsWith("/register.html")) anchor.href = registrationURL(link);
  }
})();
