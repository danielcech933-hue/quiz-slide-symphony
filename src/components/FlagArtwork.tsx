import type { CSSProperties } from "react";

type FlagArtworkProps = { code: string; className?: string | undefined; title?: string | undefined };

const flagTitles: Record<string, string> = {
  EE: "Estonsko", MT: "Malta", ES: "Španělsko", IR: "Írán", RO: "Rumunsko",
  LV: "Lotyšsko", CA: "Kanada", TH: "Thajsko", VN: "Vietnam", IT: "Itálie",
  LI: "Lichtenštejnsko", DZ: "Alžírsko", BG: "Bulharsko", IE: "Irsko",
  FI: "Finsko", SI: "Slovinsko", KZ: "Kazachstán", KR: "Jižní Korea",
  DE: "Německo", GB: "Spojené království", LB: "Libanon", AO: "Angola",
  MN: "Mongolsko", IL: "Izrael", CM: "Kamerun", SD: "Súdán",
  CR: "Kostarika", PT: "Portugalsko", VA: "Vatikán", SM: "San Marino",
  UY: "Uruguay", CZ: "Česko",
};

function Star({ x = 1.5, y = 1, r = .22, fill = "#f6d34a" }: { x?: number; y?: number; r?: number; fill?: string }) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 ? r * .42 : r;
    return `${x + Math.cos(angle) * radius},${y + Math.sin(angle) * radius}`;
  }).join(" ");
  return <polygon points={points} fill={fill} />;
}

export function FlagArtwork({ code, className = "", title }: FlagArtworkProps) {
  const label = title ?? flagTitles[code] ?? code;
  const base: CSSProperties = { overflow: "hidden" };
  const common = { viewBox: "0 0 3 2", role: "img" as const, "aria-label": `Vlajka: ${label}`, className: `flag-artwork ${className}`, preserveAspectRatio: "xMidYMid meet" as const };
  const stripes = (colors: string[]) => colors.map((color, i) => <rect key={i} x="0" y={i * 2 / colors.length} width="3" height={2 / colors.length + .002} fill={color} />);
  const vertical = (colors: string[]) => colors.map((color, i) => <rect key={i} x={i * 3 / colors.length} y="0" width={3 / colors.length + .002} height="2" fill={color} />);
  let art;
  switch (code) {
    case "EE": art = stripes(["#4891d9", "#111820", "#fff"]); break;
    case "MT": art = <>{vertical(["#fff", "#d82032"])}<path d="M.36 .22h.34v.1H.36zM.48 .1h.1v.34h-.1z" fill="#aaa"/><path d="M.4 .13h.24v.24H.4z" fill="none" stroke="#aaa" strokeWidth=".025"/></>; break;
    case "ES": art = <>
      <rect width="3" height=".5" fill="#aa151b"/>
      <rect y=".5" width="3" height="1" fill="#f1bf00"/>
      <rect y="1.5" width="3" height=".5" fill="#aa151b"/>
      <g transform="translate(.72 .68)">
        <path d="M.03 .2h.34v.19H.03z" fill="#9b1c2c"/>
        <path d="M.08 .02h.24l.04 .16H.04z" fill="#c69a35" stroke="#8c5a27" strokeWidth=".025"/>
        <path d="M.08 .18h.24v.33H.08z" fill="#c69a35" stroke="#8c5a27" strokeWidth=".025"/>
        <path d="M.08 .18h.12v.16H.08zM.2 .18h.12v.16H.2zM.08 .36h.12v.15H.08zM.2 .36h.12v.15H.2z" fill="#a51d35" stroke="#8c5a27" strokeWidth=".018"/>
        <path d="M.03 .51h.34l-.04 .12H.07z" fill="#a51d35"/>
        <path d="M.15 -.08h.1v.08h-.1zM.09 -.13h.22v.05H.09z" fill="#c69a35" stroke="#8c5a27" strokeWidth=".018"/>
      </g>
    </>; break;
    case "IR": art = <>{stripes(["#239f40", "#fff", "#da0000"])}<path d="M1.5 .68l.08 .14-.08 .14-.08-.14z" fill="#da0000"/></>; break;
    case "RO": art = vertical(["#002b7f", "#fcd116", "#ce1126"]); break;
    case "LV": art = <>
      <rect y=".25" width="3" height=".6" fill="#9e1b34"/>
      <rect y=".85" width="3" height=".3" fill="#fff"/>
      <rect y="1.15" width="3" height=".6" fill="#9e1b34"/>
    </>; break;
    case "CA": art = <>
      <rect x=".375" y=".25" width=".75" height="1.5" fill="#d80621"/>
      <rect x="1.125" y=".25" width="1.5" height="1.5" fill="#fff"/>
      <rect x="2.625" y=".25" width=".75" height="1.5" fill="#d80621"/>
      <path d="M1.875 .42l.13 .24.23-.1-.06 .24.2 .1-.23 .13.06 .21-.21-.08-.12 .26-.12-.26-.21 .08.06-.21-.23-.13.2-.1-.06-.24.23 .1z" fill="#d80621"/>
    </>; break;
    case "TH": art = <>
      <rect y=".25" width="3" height=".25" fill="#a51931"/>
      <rect y=".5" width="3" height=".25" fill="#fff"/>
      <rect y=".75" width="3" height=".5" fill="#2d2a4a"/>
      <rect y="1.25" width="3" height=".25" fill="#fff"/>
      <rect y="1.5" width="3" height=".25" fill="#a51931"/>
    </>; break;
    case "VN": art = <>
      <rect y=".25" width="3" height="1.5" fill="#da251d"/>
      <Star x={1.5} y={1} r={.5} fill="#ffdf00"/>
    </>; break;
    case "IT": art = vertical(["#009246", "#fff", "#ce2b37"]); break;
    case "LI": art = <><rect width="3" height="1" fill="#002b7f"/><rect y="1" width="3" height="1" fill="#ce1126"/><path d="M.42 .2h.55v.18H.42zM.55 .38h.3v.14h-.3z" fill="#f5d34e"/></>; break;
    case "DZ": art = <>{vertical(["#006233", "#fff"])}<path d="M1.62 .52a.48 .48 0 1 0 .36 .82.42 .42 0 1 1-.36-.82" fill="#d21034"/><Star x={1.78} y={1.08} r={.22} fill="#d21034"/></>; break;
    case "BG": art = stripes(["#fff", "#00966e", "#d62612"]); break;
    case "IE": art = vertical(["#169b62", "#fff", "#ff883e"]); break;
    case "FI": art = <><rect width="3" height="2" fill="#fff"/><path d="M.85 0h.36v2H.85zM0 .82h3v.36H0z" fill="#003580"/></>; break;
    case "SI": art = <>{stripes(["#fff", "#003da5", "#ed1c24"])}<path d="M.2 .1l.42 .1-.08 .52-.34.2-.12-.6z" fill="#003da5" stroke="#f4d45a" strokeWidth=".035"/></>; break;
    case "KZ": art = <><rect width="3" height="2" fill="#00afca"/><circle cx="1.5" cy=".72" r=".24" fill="#f5d34b"/><path d="M1.5 1.08l-.4 .55h.8z" fill="#f5d34b"/><path d="M.3 .25v1.5M2.7 .25v1.5" stroke="#f5d34b" strokeWidth=".035"/></>; break;
    case "KR": art = <><rect width="3" height="2" fill="#fff"/><path d="M1.5 .56a.42 .42 0 0 1 0 .84.21 .21 0 0 0 0-.42.21 .21 0 0 1 0-.42" fill="#cd2e3a"/><path d="M1.5 1.4a.42 .42 0 0 1 0-.84.21 .21 0 0 0 0 .42.21 .21 0 0 1 0 .42" fill="#0047a0"/><path d="M.38 .35l.38.18M.32 .48l.38.18M2.25 1.35l.38.18M2.3 1.48l.38.18" stroke="#111" strokeWidth=".09"/></>; break;
    case "DE": art = stripes(["#111", "#d00", "#ffce00"]); break;
    case "GB": art = <><rect width="3" height="2" fill="#012169"/><path d="M0 0l3 2M3 0L0 2" stroke="#fff" strokeWidth=".42"/><path d="M0 0l3 2M3 0L0 2" stroke="#c8102e" strokeWidth=".18"/><path d="M1.27 0h.46v2h-.46zM0 .77h3v.46H0z" fill="#fff"/><path d="M1.38 0h.24v2h-.24zM0 .88h3v.24H0z" fill="#c8102e"/></>; break;
    case "LB": art = <>{stripes(["#ed1c24", "#fff", "#ed1c24"])}<path d="M1.5 .55l-.24 .4h.15l-.18 .3h.54l-.18-.3h.15z" fill="#16864b"/></>; break;
    case "AO": art = <><rect width="3" height="1" fill="#cc092f"/><rect y="1" width="3" height="1" fill="#111"/><circle cx="1.5" cy="1" r=".3" fill="none" stroke="#f7d34d" strokeWidth=".08"/><Star x={1.5} y={.68} r={.22}/></>; break;
    case "MN": art = <>{vertical(["#c4272f", "#0066b3", "#c4272f"])}<path d="M.42 .34h.16v.18h-.16zM.35 .54h.3v.1h-.3zM.42 .68h.16v.22h-.16z" fill="#f4d34c"/></>; break;
    case "IL": art = <><rect width="3" height="2" fill="#fff"/><rect y=".28" width="3" height=".22" fill="#0038b8"/><rect y="1.5" width="3" height=".22" fill="#0038b8"/><path d="M1.5 .7l.25 .15v.3l-.25 .15-.25-.15v-.3zM1.5 .7l.25 .45h-.5z" fill="none" stroke="#0038b8" strokeWidth=".06"/></>; break;
    case "CM": art = <>{vertical(["#007a5e", "#ce1126", "#fcd116"])}<Star x={1.5} y={1} r={.27}/></>; break;
    case "SD": art = <>{stripes(["#d21034", "#fff", "#111"])}<path d="M0 0v2l1.18-1z" fill="#007229"/></>; break;
    case "CR": art = stripes(["#002b7f", "#fff", "#ce1126", "#fff", "#002b7f"]); break;
    case "PT": art = <>{vertical(["#006600", "#ff0000"])}<circle cx="1.02" cy="1" r=".23" fill="#ffdf00" stroke="#fff" strokeWidth=".035"/><rect x=".94" y=".79" width=".16" height=".42" fill="#fff" stroke="#c00" strokeWidth=".025"/></>; break;
    case "VA": art = <>{vertical(["#ffdf00", "#fff"])}<circle cx="2.22" cy="1" r=".28" fill="#f4d34b"/><path d="M2.22 .72v.56M1.94 1h.56" stroke="#9b6b16" strokeWidth=".06"/></>; break;
    case "SM": art = <><rect width="3" height="1" fill="#fff"/><rect y="1" width="3" height="1" fill="#5eb6e4"/><circle cx="1.5" cy="1" r=".18" fill="#f4d34b"/></>; break;
    case "UY": art = <>{stripes(["#fff", "#0038a8", "#fff", "#0038a8", "#fff", "#0038a8", "#fff", "#0038a8", "#fff"])}<circle cx=".43" cy=".34" r=".24" fill="#fff"/><circle cx=".43" cy=".34" r=".16" fill="#f5c400"/><Star x={.43} y={.34} r={.13} fill="#fff"/></>; break;
    case "CZ": art = <><rect width="3" height="1" fill="#fff"/><rect y="1" width="3" height="1" fill="#d7141a"/><path d="M0 0v2l1.55-1z" fill="#11457e"/></>; break;
    default: art = <><rect width="3" height="2" fill="#1d3557"/><text x="1.5" y="1.35" textAnchor="middle" fill="#fff" fontSize=".5">{code}</text></>;
  }
  return <svg {...common} style={base}>{art}</svg>;
}

export type OutlineCountryCode = "NO" | "CY" | "HU" | "FR" | "AR";

export function CountryOutline({ code }: { code: OutlineCountryCode }) {
  const paths: Record<OutlineCountryCode, string> = {
    NO: "M190 18 L230 38 216 72 240 102 216 138 231 171 202 201 213 236 181 267 188 300 151 329 163 360 128 391 139 425 105 455 117 493 82 523 95 560 62 590 75 625 47 656 65 692 39 727 62 763 41 800 72 829 55 865 91 892 81 930 116 954 110 987 146 1005 137 1037 171 1053 160 1080 190 1090 212 1056 197 1025 220 994 204 960 232 925 214 891 241 854 222 820 247 785 224 752 249 716 224 682 245 645 217 611 239 574 210 541 232 505 204 471 224 437 194 402 213 366 184 331 204 296 176 260 195 225 169 188 188 151 164 112 185 78 165 47Z",
    CY: "M65 560 C150 520 230 500 315 518 C390 535 455 520 520 486 C570 462 625 474 665 500 C630 535 570 550 520 555 C430 568 370 585 300 582 C210 578 130 600 65 560Z",
    HU: "M90 280 L250 230 380 265 490 230 630 270 760 235 910 270 1010 240 1110 300 1090 430 1150 520 1060 620 920 610 810 670 670 640 540 680 410 640 300 665 180 600 100 520 120 400Z",
    FR: "M210 130 L400 85 550 145 710 105 850 175 1030 165 1130 300 1090 440 1180 560 1080 690 950 740 860 870 700 850 600 930 440 865 310 900 190 790 120 650 150 500 90 360Z",
    AR: "M410 80 L620 110 680 220 630 340 700 450 650 560 610 690 550 810 510 950 450 1100 390 1000 350 870 310 760 270 640 300 520 250 410 310 300 330 190Z",
  };
  return <svg className="native-outline-art country-outline" viewBox="0 0 1200 1200" role="img" aria-label="Obrys státu">
    <path d={paths[code]} />
  </svg>;
}
