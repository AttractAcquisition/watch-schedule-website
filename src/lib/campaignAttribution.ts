// Share the most recent tagged Meta visit with the signup subdomain for seven days.
// Only the numeric ad identifiers and publisher code belong on the account.
export function rememberPaidVisit(search: URLSearchParams) {
  if (!document.cookie.split("; ").includes("ws_marketing=allow")) return;
  if (search.get("utm_medium") !== "paid_social") return;
  const campaign = search.get("utm_campaign");
  const adSet = search.get("utm_term");
  const ad = search.get("utm_content");
  const source = search.get("utm_source");
  if (![campaign, adSet, ad].every(id => id && /^\d{5,22}$/.test(id))) return;
  const publisher = source && /^(fb|ig|msg|an|facebook|instagram|threads)$/i.test(source) ? source.toLowerCase() : "unknown";
  document.cookie = `ws_paid_visit=${campaign}.${adSet}.${ad}.${publisher}; Domain=watchschedule.com; Path=/; Max-Age=604800; SameSite=Lax; Secure`;
}
