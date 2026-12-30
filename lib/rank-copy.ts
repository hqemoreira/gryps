/** Display copy for Model v0.4 ranked connectivity options. Does not change scores or ranks. */

import { PRIORITY_LABELS, type AdvisorPriorityId } from "@/lib/advisor-priorities";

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
  infrastructure: "infrastruktuuri",
  other: "muu",
};

const SECTOR_FORM: Record<string, { en: string; fi: string }> = {
  forestry: { en: "Forestry", fi: "Metsätalous" },
  mining: { en: "Mining", fi: "Kaivostoiminta" },
  maritime: { en: "Maritime", fi: "Merenkulku" },
  energy: { en: "Energy", fi: "Energia" },
  research: { en: "Research", fi: "Tutkimus" },
  arctic: { en: "Arctic / Polar", fi: "Arktinen / polaarinen" },
  integrator: { en: "Systems Integrator", fi: "Järjestelmäintegraattori" },
  infrastructure: { en: "Infrastructure", fi: "Infrastruktuuri" },
  other: { en: "Other", fi: "Muu" },
};

const AUTONOMY_FORM: Record<string, { en: string; fi: string }> = {
  manual: { en: "Manual operations", fi: "Manuaalinen toiminta" },
  "remote-operated": { en: "Remote-operated", fi: "Etäohjattu" },
  autonomous: { en: "Autonomous", fi: "Autonominen" },
  mixed: { en: "Mixed", fi: "Sekoitettu" },
};

const CRITICALITY_FORM: Record<string, { en: string; fi: string }> = {
  standard: { en: "Standard", fi: "Vakio" },
  high: { en: "High criticality", fi: "Korkea kriittisyys" },
  "safety-critical": { en: "Safety-critical", fi: "Turvakriittinen" },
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

export function localizeSector(sector: string, lang: Lang): string {
  if (lang !== "fi") return sector;
  return SECTOR_FI[sector] ?? sector;
}

const AUTONOMY_FI: Record<string, string> = {
  manual: "manuaalinen",
  "remote-operated": "etäohjattu",
  autonomous: "autonominen",
  mixed: "sekoitettu",
};

const CRITICALITY_FI: Record<string, string> = {
  standard: "vakio",
  high: "korkea",
  "safety-critical": "turvakriittinen",
};

export function localizeAutonomy(level: string, lang: Lang): string {
  if (lang !== "fi") return level;
  return AUTONOMY_FI[level] ?? level;
}

export function localizeCriticality(level: string, lang: Lang): string {
  if (lang !== "fi") return level;
  return CRITICALITY_FI[level] ?? level;
}

export function advisorFormSectorLabel(id: string, lang: Lang): string {
  return SECTOR_FORM[id]?.[lang] ?? id;
}

export function advisorFormAutonomyLabel(id: string, lang: Lang): string {
  return AUTONOMY_FORM[id]?.[lang] ?? id;
}

export function advisorFormCriticalityLabel(id: string, lang: Lang): string {
  return CRITICALITY_FORM[id]?.[lang] ?? id;
}

export function localizePriority(id: string, lang: Lang): string {
  const row = PRIORITY_LABELS[id as AdvisorPriorityId];
  if (row) return row[lang];
  return id.replace(/_/g, " ");
}

export function localizeResearchVertical(id: string, lang: Lang): string {
  return SECTOR_FORM[id]?.[lang] ?? (lang === "fi" ? (SECTOR_FI[id] ?? id) : id);
}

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

const TRADE_OFF_FI: Record<string, string> = {
  "Lower throughput than broadband LEO — better as control/backup than primary video.":
    "Pienempi siirtokapasiteetti kuin LEO-laajakaistalla — sopii paremmin ohjaukseen/varapoluksi kuin ensisijaiseksi videoksi.",
  "Higher orbital-class latency (GEO) — less suited to latency-sensitive autonomy.":
    "Korkeampi rataluokan latenssi (GEO) — heikommin sopiva latenssiherkkään autonomiaan.",
  "Hardware/sky-view demands are higher than compact LEO kits.":
    "Laitteisto- ja taivasnäkymävaatimukset ovat suuremmat kuin kompakteissa LEO-sarjoissa.",
  "Pair with an independent orbital class if redundancy is mission-critical.":
    "Yhdistä itsenäiseen rataluokkaan, jos redundanssi on tehtäväkriittinen.",
  "Still requires on-site sky-view survey — model commentary is not a site measurement.":
    "Edellyttää yhä paikan päällä tehtävää taivasnäkymäkatselmusta — mallikommentti ei ole kohdemittaus.",
};

const SCORE_EXPLAIN_FI: Record<string, string> = {
  "No documented path — redundancy contributes nothing to the Signature.":
    "Dokumentoitua polkua ei ole — redundanssi ei tuo pisteitä Signatureen.",
  "Single-provider setup limits redundancy; correlated outage risk remains.":
    "Yhden toimittajan kokoonpano rajoittaa redundanssia; korreloitu katkoriski jää.",
  "Multiple documented catalog paths strengthen failover posture in the model.":
    "Useat dokumentoidut hakemistopolut vahvistavat varapolkuasentoa mallissa.",
  "Some redundancy is documented, but orbital-class concentration still limits diversity.":
    "Jonkin verran redundanssia on dokumentoitu, mutta rataluokan keskittyminen rajoittaa yhä hajautusta.",
  "Lower autonomy dependency leaves more operational margin when connectivity degrades.":
    "Pienempi autonomiariippuvuus jättää enemmän toimintamarginaalia, kun yhteys heikkenee.",
  "Mixed or remote-operated profiles increase sensitivity to path loss.":
    "Seka- tai etäohjatut profiilit lisäävät herkkyyttä polun menetykselle.",
  "Autonomous / high-dependency profiles penalize weak redundancy in the Signature.":
    "Autonomiset / korkean riippuvuuden profiilit rankaisevat heikkoa redundanssia Signaturessa.",
  "Catalog confidence for the selected providers is comparatively strong at this latitude.":
    "Valittujen toimittajien katalogiluottamus on tällä leveysasteella suhteellisen vahva.",
  "Provider catalog confidence is moderate or degraded (e.g. GEO at high latitude).":
    "Toimittajien katalogiluottamus on kohtalainen tai heikentynyt (esim. GEO korkealla leveysasteella).",
};

const RISK_DETAIL_FI: Record<string, string> = {
  "Single-provider dependency — no documented fallback path.":
    "Yhden toimittajan riippuvuus — dokumentoitua varapolkua ei ole.",
  "GEO elevation degradation at high latitude — unreliable as sole primary.":
    "GEO-elevaation heikkeneminen korkealla leveysasteella — epäluotettava ainoana pääpolkuna.",
  "Terrain/canopy obstruction risk in forested valleys.":
    "Maasto- / latvusesteiden riski metsäisissä laaksoissa.",
  "Autonomous operation with zero connectivity redundancy.":
    "Autonominen toiminta ilman yhteysredundanssia.",
  "Safety-critical operation below resilience threshold.":
    "Turvakriittinen toiminta resilienssikynnyksen alla.",
  "GEO unusable above 72°N for reliable primary connectivity.":
    "GEO käyttökelvoton yli 72°N luotettavaan pääyhteyteen.",
  "No current provider selected — assessment assumes zero documented satellite path.":
    "Toimittajaa ei ole valittu — arvio olettaa, ettei dokumentoitua satelliittipolkua ole.",
  "Providers share the same orbital class — correlated outage risk remains.":
    "Toimittajat jakavat saman rataluokan — korreloitu katkoriski jää.",
};

const SEVERITY_FI: Record<string, string> = {
  critical: "kriittinen",
  high: "korkea",
  medium: "keskitaso",
  low: "matala",
};

const HEADLINE_RE = /^Recommended: (.+) — (.+) for this (.+) scenario\.$/;
const SECOND_RE = /^(.+) ranked second — (.+)$/;
const PRIORITY_RE = /^Mission priorities applied: (.+)\.$/;
const LAT_HIGH_RE =
  /^High latitude \(([0-9.]+)°N\) reduces GEO usefulness and weights polar-capable LEO more heavily\.$/;
const LAT_SUB_RE =
  /^Sub-Arctic latitude \(([0-9.]+)°N\) — LEO paths remain favourable; GEO elevation is constrained\.$/;
const LAT_MID_RE =
  /^Mid-high latitude \(([0-9.]+)°N\) — orbital geometry is comparatively favourable in the model\.$/;
const SCORED_RE = /^(.+) scored (\d+)\/(\d+) in Model v0\.4\.$/;
const OVERALL_RE =
  /^Resilience (\d+)\/100 · ([A-F]) — (comparatively strong modeled posture for this profile|usable baseline with documented gaps before a stronger readiness posture|below an acceptable threshold for this operational profile in the model)\.(?: Primary modeled concern: (.+)\.)?$/;
const LEVER_ADD_RE =
  /^Add (.+) \((backup catalog path|catalog path with orbit or LEO-class mix)\)$/;
const ONLY_PROVIDER_RE = /^Only (.+) is documented\. No independent failover path\.$/;
const OVERALL_BODY_FI: Record<string, string> = {
  "comparatively strong modeled posture for this profile":
    "suhteellisen vahva mallinnettu asento tälle profiilille",
  "usable baseline with documented gaps before a stronger readiness posture":
    "käyttökelpoinen lähtötaso dokumentoiduin aukoin ennen vahvempaa valmiusasentoa",
  "below an acceptable threshold for this operational profile in the model":
    "alle hyväksyttävän kynnyksen tälle toimintaprofiilille mallissa",
};

function localizePriorityList(raw: string, lang: Lang): string {
  return raw
    .split(", ")
    .map((part) => {
      const id = part.trim().replace(/\s+/g, "_") as AdvisorPriorityId;
      return PRIORITY_LABELS[id]?.[lang] ?? part;
    })
    .join(", ");
}

function localizeConcernLabel(label: string, lang: Lang): string {
  const exact = Object.keys(RISK_FI).find((key) => key.toLowerCase() === label.toLowerCase());
  if (!exact) return label;
  const localized = localizeRiskLabel(exact, lang);
  return localized.charAt(0).toLowerCase() + localized.slice(1);
}

export function localizeBestFor(bestFor: string, lang: Lang): string {
  if (lang !== "fi") return bestFor;
  if (BEST_FOR_FI[bestFor]) return BEST_FOR_FI[bestFor];
  const key = Object.keys(BEST_FOR_FI).find((item) => item.toLowerCase() === bestFor.toLowerCase());
  return key ? BEST_FOR_FI[key] : bestFor;
}

export function localizeBestIfCondition(condition: string, lang: Lang): string {
  if (lang !== "fi") return condition;
  if (BEST_IF_FI[condition]) return BEST_IF_FI[condition];
  const fit = condition.match(/^you need a stronger fit for (.+)$/);
  if (fit) return `tarvitset vahvemman sopivuuden kohteeseen ${localizeBestFor(fit[1], "fi")}`;
  return condition;
}

export function localizeTradeOff(text: string, lang: Lang): string {
  if (lang !== "fi") return text;
  return TRADE_OFF_FI[text] ?? text;
}

export function localizeHeadline(headline: string, lang: Lang): string {
  if (lang !== "fi") return headline;
  if (headline === "All catalog paths already selected — no additional ranked backup.") {
    return "Kaikki hakemistopolut on jo valittu — lisäsijoitettua varapolkua ei ole.";
  }
  if (headline === "No recommendation available.") {
    return "Suositusta ei ole saatavilla.";
  }
  const m = headline.match(HEADLINE_RE);
  if (!m) return headline;
  const sector = SECTOR_FI[m[3]] ?? m[3];
  return `Suositus: ${m[1]} — ${localizeBestFor(m[2], "fi")} tälle ${sector}-skenaariolle.`;
}

export function localizeSecondaryReason(reason: string, lang: Lang): string {
  if (lang !== "fi") return reason;
  const note = localizeRankNote(reason, "fi");
  if (note !== reason) return note;
  const priorities = reason.match(PRIORITY_RE);
  if (priorities)
    return `Tehtävän prioriteetit käytössä: ${localizePriorityList(priorities[1], "fi")}.`;
  const second = reason.match(SECOND_RE);
  if (second) return `${second[1]} sijoittui toiseksi — ${localizeRankNote(second[2], "fi")}`;
  return reason;
}

export function localizeScoreExplanation(explanation: string, lang: Lang): string {
  if (lang !== "fi") return explanation;
  if (SCORE_EXPLAIN_FI[explanation]) return SCORE_EXPLAIN_FI[explanation];
  const high = explanation.match(LAT_HIGH_RE);
  if (high) {
    return `Korkea leveysaste (${high[1]}°N) heikentää GEO:n käyttökelpoisuutta ja painottaa polaarikykyistä LEO:ta enemmän.`;
  }
  const sub = explanation.match(LAT_SUB_RE);
  if (sub) {
    return `Subarktinen leveysaste (${sub[1]}°N) — LEO-polut pysyvät suotuisina; GEO-elevaatio on rajoittunut.`;
  }
  const mid = explanation.match(LAT_MID_RE);
  if (mid) {
    return `Keski-korkea leveysaste (${mid[1]}°N) — ratageometria on mallissa suhteellisen suotuisa.`;
  }
  const scored = explanation.match(SCORED_RE);
  if (scored) return `${scored[1]} sai ${scored[2]}/${scored[3]} mallissa v0.4.`;
  return explanation;
}

export function localizeOverallScoreExplanation(text: string, lang: Lang): string {
  if (lang !== "fi") return text;
  const m = text.match(OVERALL_RE);
  if (!m) return text;
  const body = OVERALL_BODY_FI[m[3]] ?? m[3];
  const concern = m[4]
    ? ` Ensisijainen mallinnettu huoli: ${localizeConcernLabel(m[4], "fi")}.`
    : "";
  return `Resilienssi ${m[1]}/100 · ${m[2]} — ${body}.${concern}`;
}

export function localizeLeverLabel(label: string, lang: Lang): string {
  if (lang !== "fi") return label;
  if (label === "Align autonomy classification to remote-operated") {
    return "Kohdista autonomialuokitus etäohjattuun";
  }
  const add = label.match(LEVER_ADD_RE);
  if (!add) return label;
  const bit =
    add[2] === "backup catalog path"
      ? "varahakemistopolku"
      : "hakemistopolku, jossa rata- tai LEO-luokkasekoitus";
  return `Lisää ${add[1]} (${bit})`;
}

export function localizeRiskDetail(detail: string, lang: Lang): string {
  if (lang !== "fi") return detail;
  if (RISK_DETAIL_FI[detail]) return RISK_DETAIL_FI[detail];
  const only = detail.match(ONLY_PROVIDER_RE);
  if (only) return `Vain ${only[1]} on dokumentoitu. Itsenäistä varapolkua ei ole.`;
  return detail;
}

export function localizeSeverity(severity: string, lang: Lang): string {
  if (lang !== "fi") return severity;
  return SEVERITY_FI[severity.toLowerCase()] ?? severity;
}

const OPTION_FIELD_FI: Record<string, string> = {
  "Clear sky-view assumed": "Selkeä taivasnäkymä oletetaan",
  "Low elevation at site latitude": "Matala elevaatio kohteen leveysasteella",
  "High-latitude capable": "Korkean leveysasteen kattavuus",
  "Latitude-constrained GEO": "Leveysasteen rajoittama GEO",
  "Model estimate: minutes (manual/terminal swap)":
    "Malliarvio: minuutteja (manuaalinen / päätelaitteen vaihto)",
  "Model estimate: seconds–minutes (failover config)":
    "Malliarvio: sekunteja–minuutteja (varapolun kytkentä)",
};

const ORBITAL_CHAR_FI: Record<string, string> = {
  "~500–700 ms round-trip — typical published range for geostationary orbit (~35,800 km); not a site measurement":
    "~500–700 ms edestakainen — tyypillinen julkaistu vaihteluväli geostationaariselle radalle (~35 800 km); ei kohdemittaus",
  "GEO services are typically designed for continuous coverage within the visible equatorial arc — design intent, not a GRYPS-measured availability rate":
    "GEO-palvelut suunnitellaan tyypillisesti jatkuvaan peittoon näkyvän päiväntasaajakaaren sisällä — suunnittelutarkoitus, ei GRYPSin mittaama saatavuusaste",
  "Fixed, precisely-aimed dish antenna with clear line-of-sight to the equatorial arc; higher power draw":
    "Kiinteä, tarkasti suunnattu lautasantenni, jolla on esteetön näöyhteys päiväntasaajakaareen; suurempi tehonkulutus",
  "~150–300 ms round-trip — typical published range for polar-orbit narrowband; not a site measurement":
    "~150–300 ms edestakainen — tyypillinen julkaistu vaihteluväli polaariradan kapeakaistalle; ei kohdemittaus",
  "Polar-orbit narrowband systems are typically designed for high-latitude reach with modest throughput — design intent, not a GRYPS-measured availability rate":
    "Polaariradan kapeakaistajärjestelmät suunnitellaan tyypillisesti korkean leveysasteen peittoon maltillisella siirtokapasiteetilla — suunnittelutarkoitus, ei GRYPSin mittaama saatavuusaste",
  "Small omnidirectional or low-profile fixed antenna, modest power requirements, no steerable/tracking hardware needed":
    "Pieni ympärisäteilevä tai matala kiinteä antenni, maltilliset tehovaatimukset, ei käännettävää / seuraavaa laitteistoa",
  "~20–50 ms round-trip — typical published range for broadband LEO (~340–1,200 km); not a site measurement":
    "~20–50 ms edestakainen — tyypillinen julkaistu vaihteluväli LEO-laajakaistalle (~340–1 200 km); ei kohdemittaus",
  "Broadband LEO systems typically rely on multi-satellite handoff for path continuity — design intent, not a GRYPS-measured availability rate":
    "LEO-laajakaistajärjestelmät nojaavat tyypillisesti usean satelliitin vaihtoon polun jatkuvuudeksi — suunnittelutarkoitus, ei GRYPSin mittaama saatavuusaste",
  "Compact, often self-orienting phased-array antenna requiring a clear view of the sky; moderate power requirements":
    "Kompakti, usein itse suuntautuva vaiheistettu antenni, joka tarvitsee selkeän taivasnäkymän; kohtalaiset tehovaatimukset",
  "~100–150 ms round-trip — typical published range for medium Earth orbit; not a site measurement":
    "~100–150 ms edestakainen — tyypillinen julkaistu vaihteluväli keskikorkealle Maan kiertoradalle; ei kohdemittaus",
  "MEO systems are typically positioned between GEO and LEO on latency vs coverage trade-offs — design intent, not a GRYPS-measured availability rate":
    "MEO-järjestelmät asettuvat tyypillisesti GEO:n ja LEO:n väliin latenssin ja peiton kompromisseissa — suunnittelutarkoitus, ei GRYPSin mittaama saatavuusaste",
  "Steerable/tracking antenna required given the moving orbital path; larger aperture than typical LEO terminals":
    "Käännettävä / seuraava antenni tarvitaan liikkuvan ratapolun vuoksi; suurempi aukko kuin tyypillisissä LEO-päätelaitteissa",
};

const REDUNDANCY_FI: Record<string, string> = {
  "Iridium Certus as independent backup": "Iridium Certus itsenäisenä varapolkuna",
  "Lowest incremental hardware cost · polar-capable":
    "Pienin lisälaitteistokustannus · polaarikykyinen",
  "Adds a second orbital class (polar LEO narrowband) so a Starlink/GEO outage does not halt safety-critical command.":
    "Lisää toisen rataluokan (polaarinen LEO-kapeakaista), jotta Starlink-/GEO-katko ei pysäytä turvakriittistä ohjausta.",
  "Confirms an independent narrowband path if the current dual setup still shares a failure mode (power, mount, or sky view).":
    "Vahvistaa itsenäisen kapeakaistapolun, jos nykyinen kaksoiskokoonpano yhä jakaa vikatilan (sähkö, kiinnitys tai taivasnäkymä).",
  "Dual LEO broadband (e.g. Starlink + OneWeb)":
    "Kaksois-LEO-laajakaista (esim. Starlink + OneWeb)",
  "Mid cost · two broadband paths": "Keskitason kustannus · kaksi laajakaistapolkua",
  "At 70°N+, pair broadband LEO with polar-orbit narrowband; two broadband LEOs still share weather and constellation congestion modes.":
    "Yli 70°N: yhdistä LEO-laajakaista polaariradan kapeakaistaan; kaksi LEO-laajakaistaa jakaa yhä sään ja konstellaatioruuhkan vikatilat.",
  "Independent LEO broadband operators reduce single-constellation risk for telemetry and video.":
    "Itsenäiset LEO-laajakaistaoperaattorit pienentävät yhden konstellaation riskiä telemetrialle ja videolle.",
  "Automatic failover + local mesh": "Automaattinen varapolun kytkentä + paikallinen mesh",
  "Ops / integration cost more than terminals":
    "Käyttö- / integraatiokustannus suurempi kuin päätelaitteet",
  "Failover automation and on-site mesh close the gap that dual terminals do not: human switchover delay during an incident.":
    "Varapolun automaatio ja kohteen mesh sulkevat aukon, jota kaksoispäätelaitteet eivät sulje: ihmisen vaihtoviiveen häiriön aikana.",
};

const CAVEAT_FI: Record<string, string> = {
  "Research prototype — illustrative deterministic engine output (Model v0.4).":
    "Tutkimusprototyyppi — havainnollistava deterministisen moottorin tulos (malli v0.4).",
  "Site Conditions are fixed attributes of the location; Mitigation Quality reflects operator choices.":
    "Paikan olosuhteet ovat sijainnin kiinteitä ominaisuuksia; lievennyksen laatu heijastaa operaattorin valintoja.",
  "Mission priorities re-rank recommendations; they do not change the Signature score.":
    "Tehtävän prioriteetit sijoittavat suositukset uudelleen; ne eivät muuta Signature-pistettä.",
  "Indicative research intelligence — not procurement advice or a site survey.":
    "Suuntaa-antava tutkimusäly — ei hankintaneuvontaa eikä kohdekatselmusta.",
  "Not a substitute for an on-site RF / sky-view survey.":
    "Ei korvaa paikan päällä tehtyä RF- / taivasnäkymäkatselmusta.",
};

const TEMPLATE_REC: { re: RegExp; fi: (score: string, grade: string) => string }[] = [
  {
    re: /^Resilience Signature (\d+) · ([A-F])\. Posture is comparatively strong for this profile\.$/,
    fi: (score, grade) =>
      `Resilience Signature ${score} · ${grade}. Asento on tälle profiilille suhteellisen vahva.`,
  },
  {
    re: /^Resilience Signature (\d+) · ([A-F])\. Documented gaps remain before this site meets a stronger readiness posture\.$/,
    fi: (score, grade) =>
      `Resilience Signature ${score} · ${grade}. Dokumentoituja aukkoja jää ennen kuin kohde täyttää vahvemman valmiusasennon.`,
  },
  {
    re: /^Resilience Signature (\d+) · ([A-F])\. Connectivity resilience is below an acceptable threshold for this operational profile\.$/,
    fi: (score, grade) =>
      `Resilience Signature ${score} · ${grade}. Yhteysresilienssi on hyväksyttävän kynnyksen alla tälle toimintaprofiilille.`,
  },
];

function localizeMapped(text: string, lang: Lang, table: Record<string, string>): string {
  if (lang !== "fi") return text;
  return table[text] ?? text;
}

export function localizeOptionField(text: string, lang: Lang): string {
  return localizeMapped(text, lang, OPTION_FIELD_FI);
}

export function localizeOrbitalChar(text: string, lang: Lang): string {
  return localizeMapped(text, lang, ORBITAL_CHAR_FI);
}

export function localizeRedundancyCopy(text: string, lang: Lang): string {
  return localizeMapped(text, lang, REDUNDANCY_FI);
}

export function localizeCaveat(text: string, lang: Lang): string {
  if (lang !== "fi") return text;
  if (CAVEAT_FI[text]) return CAVEAT_FI[text];
  const cap = text.match(/^Hard cap\(s\) applied: (.+)\.$/);
  if (cap) return `Kova katto käytössä: ${cap[1]}.`;
  return text;
}

export function localizeRecommendation(text: string, lang: Lang): string {
  if (lang !== "fi") return text;
  const concern = text.match(/^(.*) Primary concern: (.+)$/);
  const head = concern ? concern[1] : text;
  const bits: string[] = [];
  const consider = head.match(/^(.*) Consider (.+) \((\d+)\) — (.+)\.$/);
  const core = consider ? consider[1].trim() : head;
  const localizedHead = localizeHeadline(core, lang);
  if (localizedHead !== core) bits.push(localizedHead);
  else {
    const templ = TEMPLATE_REC.find((row) => row.re.test(core));
    const m = templ ? core.match(templ.re) : null;
    bits.push(templ && m ? templ.fi(m[1], m[2]) : core);
  }
  if (concern) bits.push(`Ensisijainen huoli: ${localizeRiskDetail(concern[2], lang)}`);
  if (consider) {
    bits.push(`Harkitse ${consider[2]} (${consider[3]}) — ${localizeRankNote(consider[4], lang)}.`);
  }
  return bits.join(" ");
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
