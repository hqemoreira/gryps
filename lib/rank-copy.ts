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
  High: "Korkea",
  Medium: "Keskitaso",
  Low: "Matala",
};

const BEST_FOR_FI: Record<string, string> = {
  "remote high-mobility ops": "etäohjatut liikkuvat operaatiot",
  "high-latitude broadband": "korkean leveysasteen laajakaista",
  "polar backup / control": "polaari-varapolku / ohjaus",
  "maritime GEO primary": "merellinen GEO-pääpolku",
  "fixed GEO link": "kiinteä GEO-yhteys",
  "general connectivity": "yleinen yhteys",
};

const THEME_FI: Record<string, string> = {
  "High Arctic / polar operations": "Korkea-arktiset / polaarioperaatiot",
  "Arctic maritime / offshore": "Arktinen merenkulku / offshore",
  "Arctic / sub-Arctic forestry": "Arktinen / subarktinen metsätalous",
  "Arctic mining & extraction": "Arktinen kaivos ja louhinta",
  "Arctic / high-latitude remote ops": "Arktiset / korkean leveysasteen etäkohteet",
  "Nordic maritime": "Pohjoismainen merenkulku",
  "Nordic forestry & timber logistics": "Pohjoismainen metsätalous ja puulogistiikka",
  "Nordic remote industrial operations": "Pohjoismaiset etäiset teollisuuskohteet",
  "Nordic mid-latitude remote operations": "Pohjoismaiset keski-leveysasteen etäkohteet",
};

const RISK_FI: Record<string, string> = {
  "Single-provider dependency": "Yhden toimittajan riippuvuus",
  "GEO elevation degradation": "GEO-elevaation heikkeneminen",
  "Terrain / canopy obstruction": "Maasto- / latvuseste",
  "Autonomous with zero redundancy": "Autonominen ilman redundanssia",
  "Below safety threshold": "Turvakynnyksen alle",
  "GEO unusable above 72°N": "GEO käyttökelvoton yli 72°N",
  "No connectivity path identified": "Yhteyspolkua ei tunnistettu",
  "No backup connectivity identified": "Varayhteyttä ei tunnistettu",
  "Orbital-class concentration": "Rataluokan keskittyminen",
  "Correlated LEO broadband risk": "Korreloitu LEO-laajakaistariski",
  "LEO broadband concentration": "LEO-laajakaistan keskittyminen",
};

const WHY_FIT_RE =
  /^Best overall fit for (.+) at ~([0-9.]+)°N given (.+), modeled coverage \((High|Medium|Low)\), and latency class \((High|Medium|Low)\)\.$/;

const METHODOLOGY_EN =
  "GRYPS is an experimental Connectivity Intelligence framework. Research context and public datasets inform deterministic Model v0.4 scoring (Site Conditions + Mitigation Quality); ranked providers follow from that composition and optional mission priorities. Outputs support human judgement — they are not procurement advice.";

const METHODOLOGY_FI =
  "GRYPS on kokeellinen Connectivity Intelligence -kehys. Tutkimuskonteksti ja julkiset aineistot tukevat determinististä mallia v0.4 (Paikan olosuhteet + Lievennyksen laatu); sijoitetut toimittajat seuraavat siitä koostumuksesta ja valinnaisista tehtäväprioriteeteista. Tulokset tukevat ihmisen harkintaa — ne eivät ole hankintaneuvontaa.";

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

export function localizeBand(band: string, lang: Lang): string {
  if (lang !== "fi") return band;
  return BAND_FI[band] ?? band;
}

export function catalogConfidenceLabel(confidence: number, lang: Lang): string {
  return lang === "fi" ? `katalogiluottamus ${confidence}` : `catalog confidence ${confidence}`;
}

export function localizeLatencyEstimate(estimate: string, lang: Lang): string {
  if (lang !== "fi") return estimate;
  return estimate.replace("(orbital-class reference)", "(rataluokan viite)");
}

export function localizeRiskLabel(label: string, lang: Lang): string {
  if (lang !== "fi") return label;
  return RISK_FI[label] ?? label;
}

export function localizeEnvironmentTheme(theme: string, lang: Lang): string {
  if (lang !== "fi") return theme;
  return THEME_FI[theme] ?? theme;
}

export function localizeMethodologyBlurb(blurb: string, lang: Lang): string {
  if (lang !== "fi") return blurb;
  const truncated = blurb.endsWith("…") || blurb.endsWith("...");
  const source = truncated ? blurb.replace(/[.…]+$/, "") : blurb;
  if (METHODOLOGY_EN.startsWith(source) || source.startsWith("GRYPS is an experimental")) {
    return truncated && METHODOLOGY_FI.length > 180
      ? `${METHODOLOGY_FI.slice(0, 177)}…`
      : METHODOLOGY_FI;
  }
  return blurb;
}

export function localizeRecommendationWhy(why: string, lang: Lang): string {
  if (lang !== "fi") return why;
  if (
    why ===
    "Every catalog path in this prototype is already selected. Ranked backups list unselected catalog paths only."
  ) {
    return "Kaikki tämän prototyypin hakemistopolut on jo valittu. Sijoitetut varapolut listaavat vain valitsemattomat hakemistopolut.";
  }
  if (why === "No ranked provider available for this profile.") {
    return "Tälle profiilille ei ole sijoitettua toimittajaa.";
  }
  const fit = why.match(WHY_FIT_RE);
  if (fit) {
    const sector = SECTOR_FI[fit[1]] ?? fit[1];
    const bestFor = BEST_FOR_FI[fit[3]] ?? fit[3];
    return `Paras kokonaissopivuus kohteeseen ${sector} noin ${fit[2]}°N, koska ${bestFor}, mallinnettu kattavuus (${localizeBand(fit[4], "fi")}) ja latenssiluokka (${localizeBand(fit[5], "fi")}).`;
  }
  return localizeRankNote(why, lang);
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
