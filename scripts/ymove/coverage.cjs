// Offline report, no API requests or signed links. Run with node scripts/ymove/coverage.cjs
// Pass --sync to apply the two review files to the app data before rebuilding the report.
const fs = require("node:fs");
const path = require("node:path");
const load = require("../load-data.cjs");
const { rows } = require("./local.cjs");
const notes = require("./review-notes.json");
const reviews = require("./visual-review.json");
const clips = require("../../src/data/ymove-clips.json");
const decisions = {...require("./strength-review.json"), ...require("./timed-review.json")};

function syncReviews() {
  const targets = new Set(rows.map(r => r.id));
  const links = {};
  // Keep the scope of incomplete demonstrations visible in the app and audit.
  const partial = new Set(["hamstring_bounce", "kickups", "wide_stance"]);
  for (const [id, { reason, clip, demonstration, replaceYouTube }] of Object.entries(decisions)) {
    if (!targets.has(id) || !reason) throw Error("Invalid exercise review " + id);
    if (clip) {
      if ((clips[id] && clips[id] !== clip) || reviews[id]?.rejected === clip)
        throw Error("Conflicting clip for " + id);
      clips[id] = clip;
      delete notes[id];
    } else {
      notes[id] = reason;
    }
    if (demonstration) {
      const url = new URL(demonstration.url);
      if (!demonstration.title || url.protocol !== "https:" || url.searchParams.has("search_query"))
        throw Error("Expected an external demonstration for " + id);
      links[id] = {...demonstration};
      if (partial.has(id)) links[id].partial = true;
      if (replaceYouTube) links[id].replaceYouTube = true;
    }
  }
  const file = path.resolve(__dirname, "../../src/data/external-demos.ts");
  const source = fs.readFileSync(file, "utf8");
  const block = /^(const references: .*? = )\{[\s\S]*?^\};/m;
  if (!block.test(source)) throw Error("Missing external demo registry");
  fs.writeFileSync(file, source.replace(block, (_, prefix) => prefix + JSON.stringify(links, null, 2) + ";"));
  fs.writeFileSync(require.resolve("../../src/data/ymove-clips.json"), JSON.stringify(clips, null, 2) + "\n");
  fs.writeFileSync(require.resolve("./review-notes.json"), JSON.stringify(notes, null, 2) + "\n");
}
if (require.main === module && process.argv.includes("--sync")) syncReviews();

const { byId } = load("@/data/exercises");
const { fullName } = load("@/lib/exercise-name");
const { fallbackDemo } = load("@/data/external-demos");
const coverage = rows.map(({id,name,frames}) => {
  const members = byId(id)?.combo?.moves.map(m => m.id);
  const combo = members?.length && members.every(m => Object.hasOwn(clips,m));
  const sampled = !!clips[id] && reviews[id]?.sampled === clips[id];
  const video = clips[id] ? "Mapped" : combo ? "Combo" : notes[id] ? "Variant check" : "Open";
  const reason = clips[id]
    ? (sampled ? "Clip sampled." : "Clip pending visual review.") + (decisions[id]?.clip === clips[id] ? " " + decisions[id].reason : "")
    : combo ? "Uses individual clips for " + members.map(m=>fullName(byId(m).name)).join(", ")
    : notes[id] || "No confirmed match yet. Catalogue absence is unverified.";
  const demo = fallbackDemo(id,true);
  const fallback = demo?.url && !new URL(demo.url).searchParams.has("search_query") ? demo.url : "";
  return { id,name:fullName(name),video,sampled,reason,frames,fallback,linkTitle:demo?.title,partial:!!demo?.partial };
});
module.exports = coverage;
if (require.main === module) {
  const count = test => coverage.filter(test).length;
  const gaps = coverage.filter(x=>x.video==="Open" || x.video==="Variant check");
  const esc = text => String(text).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
  const summary = [
    coverage.length+" entries",
    count(x=>x.video==="Mapped")+" direct YMove mappings ("+count(x=>x.sampled)+" sampled)",
    count(x=>x.video==="Combo")+" combos with individual clips",
    gaps.length+" without a direct or combo match",
    gaps.filter(x=>x.fallback).length+" of those with external links ("+gaps.filter(x=>x.partial).length+" partial)",
    count(x=>!x.frames.length)+" missing Klay art"
  ].join(" · ");
  const html = `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Klay | Exercise media</title><style>
body{font:16px/1.45 system-ui;background:#f6f4ee;color:#1c211e;margin:4vw}h1{letter-spacing:-.05em;margin-bottom:0}
header{position:sticky;top:0;background:#f6f4ee;padding:12px 0;border-bottom:2px solid}
input,select{font:inherit;border:1px solid;border-radius:10px;padding:10px;max-width:100%;margin-bottom:5px}
article{display:grid;grid-template-columns:1fr 2fr 1fr;gap:14px;padding:18px 0;border-bottom:1px solid #ccc;overflow-wrap:anywhere}
article[hidden]{display:none}small{display:block;color:#65675f}a{color:#305d73}img{width:90px;max-width:100%}b{display:block}
@media(max-width:600px){article{grid-template-columns:1fr}img{width:120px}}</style>
<h1>Exercise media</h1><p>${summary}</p>
<p>Mappings describe catalogue matches. Only sampled clips have a visual check recorded. External links can point to publisher guides or videos. Playback and availability can change.</p>
<header><input placeholder="Find an exercise" type=search aria-label="Find an exercise">
<select aria-label="Coverage"><option value=gap>Missing YMove match</option><option value=art>Missing Klay art</option><option value=both>Missing both</option><option value=pending>YMove awaiting visual review</option><option value=partial>Partial external references</option><option value=unlinked>Missing match and external link</option><option value=all>All exercises</option></select> <output></output></header>
${coverage.sort((a,b)=>a.name.localeCompare(b.name)).map(x=>{
  const gap = gaps.includes(x);
  const tags = ["all", gap && "gap", !x.frames.length && "art", gap && !x.frames.length && "both",
    x.video==="Mapped" && !x.sampled && "pending", x.partial && "partial", gap && !x.fallback && "unlinked"];
  return `<article data-tags="${tags.filter(Boolean).join(" ")}">
<div><b>${esc(x.name)}</b><small>${esc(x.id)}</small></div>
<div><b>${x.video}</b>${esc(x.reason)} ${x.fallback?`<small>${x.partial?"Partial reference":"External link"} · <a href="${esc(x.fallback)}">${esc(x.linkTitle)}</a></small>`:""}</div>
<div>${x.frames.map(f=>`<a href="${esc(f)}"><img loading=lazy alt="Klay frame" src="${esc(f)}"></a>`).join("") || "Klay art needed"}</div></article>`;
}).join("")}
<script>function filter(){let n=0;const q=document.querySelector("input").value.toLowerCase(),v=document.querySelector("select").value;
for(const a of document.querySelectorAll("article")){a.hidden=!a.textContent.toLowerCase().includes(q)||!a.dataset.tags.split(" ").includes(v);if(!a.hidden)n++}
document.querySelector("output").textContent=n+" shown"}document.oninput=filter;filter()</script>`;
  const dir = path.resolve(__dirname, "../../audit");
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"exercise-media.html"),html);
  console.log(summary);
}
