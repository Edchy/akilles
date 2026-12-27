// Orthographic side views. The actor is a transparent sprite pair. The rigid
// apparatus has one local coordinate system, rotated about the fixed floor pin.
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const here = fileURLToPath(new URL(".", import.meta.url));
// Per pose: grip x/y on a 320-unit sprite, floor y, figure scale.
const scenes = {
  press:    [32, 270, [[199,119,296,1.04],[162,66,296,.97]]],
  kneeling: [32, 254, [[221,141,281,1.04],[190,82,281,.97]]],
  squat:    [330,239, [[93,128,296,1],[84,168,296,1]]],
  row:      [335,221, [[86,240,284,1],[97,194,284,1]]],
  rdl:      [309,226, [[86,194,300,1],[84,256,300,1]]],
};
const floor = 328, pin = floor - 11;
for (const [id,[pivot, length, poses]] of Object.entries(scenes)) {
  const sprite = (await sharp(join(here,"clay/landmine",id+".webp")).png().toBuffer()).toString("base64");
  for (const [i,[x,y,ground,scale]] of poses.entries()) {
    const row = id === "row";
    const dy = floor - (ground-y)*scale - pin;
    const dx = (pivot<180?1:-1)*Math.sqrt(length*length-dy*dy);
    const angle = Math.atan2(dy,dx)*180/Math.PI;
    const disc = row ? length+25 : length-38;
    const end = row ? length+49 : length;
    const actor = `<svg x="${pivot+dx-x*scale}" y="${floor-ground*scale}" width="${320*scale}" height="${320*scale}" viewBox="${320*i} 0 320 320" overflow="hidden">
      <image width="640" height="320" href="data:image/png;base64,${sprite}"/>
    </svg>`;
    const bar = `<g transform="translate(${pivot} ${pin}) rotate(${angle})">
      <rect y="-3" width="${end}" height="6" fill="url(#steel)" stroke="#555552" stroke-width=".6"/>
      <rect x="${disc-6}" y="-4.2" width="${end-disc+6}" height="8.4" rx="1" fill="url(#steel)" stroke="#565756" stroke-width=".6"/>
      <rect x="${disc-5}" y="-24" width="10" height="48" rx="2.2" fill="url(#rubber)" stroke="#242322" stroke-width=".5"/>
      <rect x="${disc+5}" y="-5.5" width="3" height="11" rx=".8" fill="#525252"/>
    </g>`;
    const svg = `<svg width="1080" height="1080" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="steel" x2="0" y2="1">
        <stop stop-color="#77797b"/><stop offset=".34" stop-color="#e1dfdb"/><stop offset="1" stop-color="#797b7c"/>
      </linearGradient>
      <linearGradient id="rubber"><stop stop-color="#212226"/><stop offset=".43" stop-color="#47474a"/><stop offset="1" stop-color="#272729"/></linearGradient>
      <radialGradient id="shadow"><stop stop-opacity=".16"/><stop offset="1" stop-opacity="0"/></radialGradient>
      <clipPath id="hand"><ellipse cx="${pivot+dx}" cy="${pin+dy}" rx="9" ry="10"/></clipPath>
    </defs>
    <rect width="360" height="360" fill="#fdfcfb"/>
    <ellipse cx="${pivot<180?242:108}" cy="${floor}" rx="119" ry="5" fill="url(#shadow)"/>
    <ellipse cx="${pivot}" cy="${floor}" rx="25" ry="4" fill="url(#shadow)"/>
    ${row ? actor+bar+'<g clip-path="url(#hand)">'+actor+'</g>' : bar+actor}
    <g transform="translate(${pivot} ${pin})">
      <path d="M-12 9 L-6 -3 Q0 -11 6 -3 L12 9Z" fill="url(#rubber)"/>
      <rect x="-16" y="7" width="32" height="4" rx="1.5" fill="#29292b"/>
      <circle r="3" fill="#b5b4b1"/>
    </g></svg>`;
    await sharp(Buffer.from(svg)).resize(900).webp({quality:90}).toFile(join(here,"../assets/clay/classic/landmine_"+id+"-"+i+".webp"));
  }
}
