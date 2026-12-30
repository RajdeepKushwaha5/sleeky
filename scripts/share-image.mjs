/**
 * Draws the picture shown when the site is shared, in the style of the hero.
 * Needs Chrome. Run after changing a name, role, or win:
 *   node scripts/share-image.mjs
 */
import { readFile } from "node:fs/promises";

import puppeteer from "puppeteer-core";
import sharp from "sharp";

const OUTPUT = "src/app/opengraph-image.jpg";
const [WIDTH, HEIGHT] = [1200, 630];
const CHROME =
  process.env.CHROME_PATH ??
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
/** Hackathons won; each one lights a mark on the ring. */
const WINS = 11;
const [CX, CY] = [862, 315];
const LENS_RADIUS = 158;
const GOLD = "#f5b32f";

const dataUrl = async (path, type) =>
  `data:${type};base64,${(await readFile(path)).toString("base64")}`;
const font = (file) => dataUrl(`src/assets/fonts/${file}`, "font/woff2");

const at = (radius, degrees) => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(angle), CY + radius * Math.sin(angle)].map(
    (value) => value.toFixed(1)
  );
};
const spoke = (from, to, degrees, style) => {
  const [x1, y1] = at(from, degrees);
  const [x2, y2] = at(to, degrees);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${style}/>`;
};
const ring = (radius, style) =>
  `<circle cx="${CX}" cy="${CY}" r="${radius}" ${style}/>`;
const range = (length) => Array.from({ length }, (_, index) => index);

const scale = range(120)
  .map((index) => {
    const isMajor = index % 10 === 0;
    return spoke(
      isMajor ? 176 : 182,
      190,
      index * 3,
      `stroke-opacity="${isMajor ? 0.9 : 0.4}" stroke-width="${isMajor ? 2 : 1}"`
    );
  })
  .join("");

const WIN_STEP = 13;
const winMarks = range(WINS)
  .map((index) => {
    const degrees = 45 + (index - (WINS - 1) / 2) * WIN_STEP;
    return spoke(
      206,
      232,
      degrees,
      `stroke="${GOLD}" stroke-width="9" stroke-linecap="butt"`
    );
  })
  .join("");

const satellites = [205, 262, 318]
  .map((degrees) => {
    const [x, y] = at(262, degrees);
    return `<circle cx="${x}" cy="${y}" r="8" fill="#050506" stroke-width="1.6" stroke-opacity=".85"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff" stroke="none"/>`;
  })
  .join("");

/** Neurons per layer of the network inside the lens. */
const LAYERS = [3, 5, 6, 5, 3];
const LAYER_GAP = 56;
const NODE_GAP = 42;
/** The neuron that fires in each layer, which draws one lit path. */
const FIRING = [2, 3, 2, 1, 1];

const node = (layer, index) => [
  CX + (layer - (LAYERS.length - 1) / 2) * LAYER_GAP,
  CY + (index - (LAYERS[layer] - 1) / 2) * NODE_GAP,
];
const link = (layer, from, to, style) => {
  const [x1, y1] = node(layer, from);
  const [x2, y2] = node(layer + 1, to);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${style}/>`;
};
const links = LAYERS.slice(0, -1).flatMap((count, layer) =>
  range(count).flatMap((from) =>
    range(LAYERS[layer + 1]).map((to) =>
      link(layer, from, to, 'stroke-opacity=".26" stroke-width="1.1"')
    )
  )
);
const litPath = FIRING.slice(0, -1).map((from, layer) =>
  link(layer, from, FIRING[layer + 1], `stroke="${GOLD}" stroke-width="4"`)
);
const nodes = LAYERS.flatMap((count, layer) =>
  range(count).map((index) => {
    const [x, y] = node(layer, index);
    return FIRING[layer] === index
      ? `<circle cx="${x}" cy="${y}" r="26" fill="url(#spark)" stroke="none"/><circle cx="${x}" cy="${y}" r="10" fill="${GOLD}" stroke="none"/>`
      : `<circle cx="${x}" cy="${y}" r="7.5" fill="#050506" stroke-width="2.2"/>`;
  })
);
const networkArt = [...links, ...litPath, ...nodes].join("");

const [serif, mono] = await Promise.all([
  font("PlayfairDisplay-Variable.woff2"),
  font("IBMPlexMono-500.woff2"),
]);

const html = `<!doctype html><style>
@font-face{font-family:Playfair;src:url(${serif});font-weight:400 700}
@font-face{font-family:Plex;src:url(${mono})}
*{margin:0;box-sizing:border-box}
body{width:${WIDTH}px;height:${HEIGHT}px;background:#050506;color:#fff;position:relative;overflow:hidden}
svg{position:absolute;inset:0}
h1{position:absolute;left:64px;top:118px;font:500 142px/.92 Playfair;letter-spacing:-.025em}
p{position:absolute;left:70px;font:500 23px/1 Plex;letter-spacing:.06em}
i{display:inline-block;width:13px;height:13px;border-radius:50%;background:#34d399;margin-right:14px}
</style>
<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none" stroke="#fff">
<defs>
<pattern id="hatch" width="12" height="12" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="12" stroke="#fff" stroke-width="2.4"/></pattern>
<pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="15" cy="15" r="1.1" fill="#fff" stroke="none"/></pattern>
<radialGradient id="glow"><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="fade"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff"/></linearGradient>
<mask id="rightward"><rect x="470" width="730" height="${HEIGHT}" fill="url(#fade)" stroke="none"/></mask>
<radialGradient id="spark"><stop stop-color="${GOLD}" stop-opacity=".6"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#dots)" opacity=".13" stroke="none"/>
<rect width="${WIDTH}" height="26" fill="url(#hatch)" opacity=".2" stroke="none"/>
<g mask="url(#rightward)">
<rect x="470" y="262" width="730" height="106" fill="url(#hatch)" opacity=".2" stroke="none"/>
<line x1="470" y1="${CY}" x2="${WIDTH}" y2="${CY}" stroke-dasharray="12 12" stroke-opacity=".55"/>
</g>
${ring(400, 'fill="url(#glow)" stroke="none"')}
<line x1="${CX}" y1="26" x2="${CX}" y2="${HEIGHT}" stroke-dasharray="12 12" stroke-opacity=".45"/>
${ring(338, 'stroke-dasharray="14 12" stroke-opacity=".38" stroke-width="1.4"')}
${ring(262, 'stroke-opacity=".6" stroke-width="1.6"')}
${ring(198, 'fill="#050506" stroke-opacity=".9" stroke-width="2"')}
${scale}${winMarks}${satellites}
${ring(LENS_RADIUS, 'fill="#0d0d10" stroke-opacity=".55" stroke-width="1.4"')}
${networkArt}
</svg>
<h1>Rajdeep<br>Singh</h1>
<p style="top:426px;font-size:21px;letter-spacing:.02em;color:#d6d6db">Full Stack Developer &amp; AI Engineer</p>
<p style="top:506px;color:${GOLD}">${WINS}× hackathon winner</p>
<p style="top:546px;color:#34d399"><i></i>open to work</p>`;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
});
try {
  const page = await browser.newPage();
  await page.setViewport({
    width: WIDTH,
    height: HEIGHT,
    deviceScaleFactor: 2,
  });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const { size } = await sharp(await page.screenshot())
    .resize(WIDTH, HEIGHT)
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
    .toFile(OUTPUT);
  console.log(`${OUTPUT}: ${Math.round(size / 1024)} KB`);
} finally {
  await browser.close();
}
