import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const outDir = "marketplace-media";
await mkdir(outDir, { recursive: true });

await sharp("de.reiner.powerbi-controller.sdPlugin/imgs/plugin.png")
  .resize(288, 288)
  .png({ compressionLevel: 9 })
  .toFile(join(outDir, "icon.png"));

const assets = [
  {
    file: "thumbnail.jpg",
    title: "Power BI Controller",
    subtitle: "Stream Deck workflows for Power BI Desktop",
    callout: "Refresh, save, deliver, QA and project setup from one deck",
    mode: "hero"
  },
  {
    file: "gallery-01-workflows.jpg",
    title: "One-Tap Sessions",
    subtitle: "Open PBIX, project folders and docs together",
    callout: "Designed for analysts who switch between customer reports all day",
    mode: "session"
  },
  {
    file: "gallery-02-automation.jpg",
    title: "Delivery And QA Actions",
    subtitle: "Backup, QA and handoff in one action",
    callout: "Every key gives visible OK/Error feedback",
    mode: "delivery"
  },
  {
    file: "gallery-03-team-standards.jpg",
    title: "Team Profile Commands",
    subtitle: "Reuse shared project commands from JSON profiles",
    callout: "Standardize repeatable Power BI rituals across the team",
    mode: "team"
  }
];

for (const asset of assets) {
  const svg = renderLandscape(asset);
  await writeFile(join(outDir, asset.file.replace(/\.jpg$/, ".svg")), svg, "utf8");
  await sharp(Buffer.from(svg)).jpeg({ quality: 92, mozjpeg: true }).toFile(join(outDir, asset.file));
}

function renderLandscape({ title, subtitle, callout, mode }) {
  const accent = "#f2c811";
  const bg = "#111827";
  const panel = "#1f2937";
  const text = "#f9fafb";
  const muted = "#cbd5e1";
  const grid = [
    ["Refresh", "Save", "Open", "Status"],
    ["Session", "DAX", "QA", "Deliver"],
    ["Backup", "Team", "Ritual", "PS"]
  ];

  const iconGrid = grid
    .flatMap((row, rowIndex) =>
      row.map((label, colIndex) => {
        const x = 1038 + colIndex * 132;
        const y = 246 + rowIndex * 132;
        return `
          <rect x="${x}" y="${y}" width="104" height="104" rx="14" fill="${panel}" stroke="#334155" stroke-width="2"/>
          <rect x="${x + 24}" y="${y + 20}" width="56" height="40" rx="5" fill="${accent}" opacity="0.95"/>
          <rect x="${x + 31}" y="${y + 66}" width="42" height="8" rx="4" fill="${text}" opacity="0.95"/>
          <text x="${x + 52}" y="${y + 94}" font-size="13" font-family="Segoe UI, Arial" text-anchor="middle" fill="${muted}">${escapeXml(label)}</text>
        `;
      })
    )
    .join("");
  const titleSize = title.length > 18 ? 64 : 76;

  const modeGraphic = {
    hero: `<path d="M218 644h78V526h-78v118Zm126 0h78V448h-78v196Zm126 0h78V492h-78v152Z" fill="${accent}"/>
           <path d="M190 684h398" stroke="${text}" stroke-width="18" stroke-linecap="round"/>`,
    session: `<rect x="184" y="520" width="462" height="250" rx="24" fill="${panel}" stroke="#334155" stroke-width="3"/>
              <path d="M236 594h214M236 650h326M236 706h248" stroke="${text}" stroke-width="16" stroke-linecap="round" opacity=".9"/>
              <path d="M536 594l52 52-52 52" fill="none" stroke="${accent}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`,
    delivery: `<rect x="184" y="532" width="462" height="224" rx="20" fill="${panel}" stroke="#334155" stroke-width="3"/>
               <path d="M236 598h358L415 692z" fill="${accent}"/>
               <path d="M236 728l130-112M594 728 464 616" stroke="${accent}" stroke-width="16" stroke-linecap="round"/>`,
    team: `<circle cx="415" cy="534" r="56" fill="${accent}"/>
           <circle cx="292" cy="612" r="44" fill="${text}"/>
           <circle cx="538" cy="612" r="44" fill="${text}"/>
           <path d="M250 760c34-78 88-116 165-116s131 38 165 116" fill="none" stroke="${accent}" stroke-width="24" stroke-linecap="round"/>`
  }[mode];

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="1920" height="960" viewBox="0 0 1920 960">
      <rect width="1920" height="960" fill="${bg}"/>
      <path d="M0 840C302 720 426 884 702 786c304-108 430-358 748-286 170 38 282 148 470 60v400H0z" fill="#0f766e" opacity=".28"/>
      <path d="M0 0h1920v960H0z" fill="url(#shade)"/>
      <defs>
        <linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#111827"/>
          <stop offset="1" stop-color="#172554"/>
        </linearGradient>
      </defs>

      <text x="138" y="178" font-size="28" font-family="Segoe UI, Arial" fill="${accent}" font-weight="700">STREAM DECK PLUGIN</text>
      <text x="138" y="278" font-size="${titleSize}" font-family="Segoe UI, Arial" fill="${text}" font-weight="800">${escapeXml(title)}</text>
      <text x="142" y="342" font-size="34" font-family="Segoe UI, Arial" fill="${muted}">${escapeXml(subtitle)}</text>
      <rect x="142" y="398" width="680" height="72" rx="12" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <text x="178" y="445" font-size="25" font-family="Segoe UI, Arial" fill="${text}">${escapeXml(callout)}</text>

      ${modeGraphic}

      <rect x="970" y="170" width="648" height="560" rx="28" fill="#0f172a" stroke="#334155" stroke-width="3"/>
      <text x="1038" y="216" font-size="26" font-family="Segoe UI, Arial" fill="${text}" font-weight="700">Power BI Actions</text>
      ${iconGrid}
      <text x="970" y="796" font-size="24" font-family="Segoe UI, Arial" fill="${muted}">Windows focused. Configurable hotkeys and PowerShell automation.</text>
    </svg>
  `;
}

function escapeXml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
