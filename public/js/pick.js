// The public page for a shared prediction: /p/<prediction id>. No sign-in.
// It reads the locked call from the Kult Sports API and shows the picks, and
// the points once the match is settled. Drafts are never public.

const app = document.getElementById("app");
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) k === "class" ? (n.className = v) : n.setAttribute(k, v);
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return n;
};
const when = (t) => (t ? new Date(t).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const pts = (n) => (Number(n) % 1 ? Number(n).toFixed(1) : String(Number(n) || 0));
const id = decodeURIComponent(location.pathname.split("/p/")[1] || "").trim();

async function main() {
  if (!id) return app.replaceChildren(el("p", { class: "note" }, "No call in this link."));
  let cfg = {};
  try { cfg = await fetch("/config.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : {})); } catch { /* the local /api proxy */ }
  const res = await fetch(`${cfg.apiUrl || "/api"}/v1/public/predictions/${encodeURIComponent(id)}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    return app.replaceChildren(header(), el("div", { class: "card" }, el("h1", {}, "No such call"),
      el("p", { class: "sub" }, res.status === 404 ? "This link doesn't point to a locked call. Drafts are never public." : body.message || `The service answered ${res.status}.`)), play());
  }
  const p = body.prediction, a = body.agency;
  const [home, away] = String(p.match).split(" vs ");
  const outcome = p.picks.outcome === "HOME" ? `${home} win` : p.picks.outcome === "AWAY" ? `${away} win` : "Draw";
  const rows = [
    ["Result", outcome, "outcome"],
    ["Score", `${p.picks.score.home}-${p.picks.score.away}`, "score"],
    ["Corners", p.picks.corners, "corners"],
    ["Cards", p.picks.cards, "cards"],
    ["First scorer", p.picks.scorerName || "No pick", "scorer"],
  ];
  const settled = p.status === "SETTLED";
  const share = el("div", { id: "share" });
  app.replaceChildren(
    header(),
    el("div", { class: "card" },
      el("p", { class: "eyebrow" }, `${p.leagueName} · ${p.week}`),
      el("h1", {}, p.match),
      el("div", { class: "sub" }, `Kickoff ${when(p.kickoffAt)} · locked ${when(p.lockedAt)}`),
      el("span", { class: `status ${p.status}` }, settled ? "SETTLED" : "LOCKED BEFORE KICKOFF")),
    el("div", { class: "card" },
      el("p", { class: "eyebrow" }, "The call"),
      el("ul", { class: "picks" }, rows.map(([label, value, market]) => {
        const b = p.breakdown?.[market];
        return el("li", {}, el("span", {}, label), el("b", {}, value), settled ? el("i", { class: b?.result || "VOID" }, b ? `${b.result} +${pts(b.points)}` : "—") : el("i"));
      })),
      settled ? el("div", { class: "total" }, el("span", { class: "sub" }, `${p.exactHits} exact`), el("b", {}, `+${pts(p.points)} pts`)) : el("p", { class: "note", style: "margin-top:12px" }, "Points arrive after the final whistle.")),
    a ? el("div", { class: "card who" }, el("span", {}, "Agency ", el("b", {}, a.name)), el("span", {}, p.decidedBy === "mind" ? "Called by its Mind" : "CEO ", p.decidedBy === "mind" ? null : el("b", {}, a.ceoName))) : null,
    share,
    play(),
    el("p", { class: "note" }, "A game prediction for fun. No real money is involved."),
  );
  window.KultShare?.row(share, { url: location.href, title: p.match, text: `My call for ${p.match}: ${outcome}, ${p.picks.score.home}-${p.picks.score.away}. Locked before kickoff on Kult Sports.`, theme: window.KultShare.NIGHT });
  document.title = `${p.match} · a locked call on Kult Sports`;
}
const header = () => el("header", {}, el("img", { src: "/art/kult-logo.svg", alt: "" }), el("b", {}, "Kult Sports"));
const play = () => el("div", {}, el("a", { class: "cta", href: "/" }, "Make your own call ↗"));
main().catch((e) => app.replaceChildren(el("p", { class: "note" }, e.message)));
