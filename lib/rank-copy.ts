/** Display copy for Model v0.4 ranked connectivity options. Does not change scores or ranks. */

type Lang = "en" | "fi";

const TYPE_FI: Record<string, string> = {
  "LEO broadband": "LEO-laajakaista",
  "LEO narrowband": "LEO-kapeakaista",
  "MEO broadband": "MEO-laajakaista",
  "MEO narrowband": "MEO-kapeakaista",
  "GEO broadband": "GEO-laajakaista",
  "GEO narrowband": "GEO-kapeakaista",
};

const NOTE_FI: Record<string, string> = {
  "Independent LEO, polar-optimized narrowband": "Itsenäinen LEO, polaarioptimoitu kapeakaista",
  "LEO broadband path for throughput diversity":
    "LEO-laajakaistapolku siirtokapasiteetin hajautukseen",
  "GEO — degraded at this latitude; use only as tertiary":
    "GEO — heikentynyt tällä leveysasteella; vain kolmanneksi poluksi",
  "GEO broadband for orbital-class diversity": "GEO-laajakaista rataluokan hajautukseen",
};

const BEST_IF_FI: Record<string, string> = {
  "redundancy and polar reach matter more than throughput":
    "redundanssi ja polaaripeitto merkitsevät enemmän kuin siirtokapasiteetti",
  "a fixed GEO path is acceptable and mobility is secondary":
    "kiinteä GEO-polku riittää ja liikkuvuus on toissijaista",
  "bandwidth and low latency matter more than independent polar backup":
    "kaista ja pieni latenssi merkitsevät enemmän kuin itsenäinen polaarivarapolku",
};

const SECTOR_FI: Record<string, string> = {
  forestry: "metsätalous",
  mining: "kaivos",
  maritime: "merenkulku",
  energy: "energia",
  research: "tutkimus",
  arctic: "arktinen",
  integrator: "integraattori",
  other: "muu",
};

const BAND_FI: Record<string, string> = {
  mild: "lievä",
  moderate: "kohtalainen",
  harsh: "ankara",
  extreme: "äärimmäinen",
  strong: "vahva",
  adequate: "riittävä",
  weak: "heikko",
  critical: "kriittinen",
};

const SUMMARY_RE =
  /^(\S+) site at ([0-9.]+)°N with (no documented connectivity path|.+) — score (\d+) · ([A-F]) \(Conditions: (\S+), Mitigation: (\S+)\)\.$/;

export function localizeRankType(type: string, lang: Lang): string {
  if (lang !== "fi") return type;
  return TYPE_FI[type] ?? type;
}

export function localizeRankNote(note: string, lang: Lang): string {
  if (lang !== "fi") return note;
  return NOTE_FI[note] ?? note;
}

export function localizeBestIfCondition(condition: string, lang: Lang): string {
  if (lang !== "fi") return condition;
  if (BEST_IF_FI[condition]) return BEST_IF_FI[condition];
  const fit = condition.match(/^you need a stronger fit for (.+)$/);
  if (fit) return `tarvitset vahvemman sopivuuden kohteeseen ${fit[1]}`;
  return condition;
}

export function localizeSignatureSummary(summary: string, lang: Lang): string {
  if (lang !== "fi") return summary;
  const m = summary.match(SUMMARY_RE);
  if (!m) return summary;
  const sector = SECTOR_FI[m[1]] ?? m[1];
  const siteNoun =
    m[1] === "arctic" ? "arktinen kohde" : m[1] === "other" ? "muu kohde" : `${sector}kohde`;
  const paths = m[3] === "no documented connectivity path" ? "ei dokumentoitua yhteyspolkua" : m[3];
  const conditions = BAND_FI[m[6]] ?? m[6];
  const mitigation = BAND_FI[m[7]] ?? m[7];
  return `${siteNoun} ${m[2]}°N, ${paths} — pisteet ${m[4]} · ${m[5]} (Olosuhteet: ${conditions}, Lievennys: ${mitigation}).`;
}
