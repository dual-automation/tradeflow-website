(() => {
  const supported = new Set(["electrical", "hvac", "sitework", "foundations", "plumbing"]);
  const picks = new URLSearchParams(window.location.search).getAll("trade");
  const endpoint = new URL("https://dualautomation.com/trade-feedback");
  if (picks.length === 1 && supported.has(picks[0])) endpoint.searchParams.set("trade", picks[0]);
  const link = document.getElementById("trade-feedback-continue");
  if (link) link.href = endpoint.href;
  window.location.replace(endpoint.href);
})();
