/** Display copy for the Model v0.4 evidence package. Does not change scores. */

import { PRIORITY_LABELS, type AdvisorPriorityId } from "@/lib/advisor-priorities";
import { localizeEnvironmentTheme, localizeMethodologyBlurb } from "@/lib/rank-copy";

type Lang = "en" | "fi";

const ASSUMPTION_FI: Record<string, string> = {
  "Clear sky-view and correct antenna installation are assumed unless contradicted by separate terrain evidence.":
    "Selkeä taivasnäkymä ja oikea antenniasennus oletetaan, ellei erillinen maastonäyttö sitä kumoa.",
  "Provider catalog confidence is a research heuristic, not a measured site availability rate.":
    "Toimittajan katalogiluottamus on tutkimusheuristiikka, ei mitattu kohteen käytettävyysaste.",
  "Mission priorities re-rank recommendations; they do not change the Signature score.":
    "Tehtävän prioriteetit sijoittavat suositukset uudelleen; ne eivät muuta Signature-pistettä.",
  "Optional AI-assisted interpretation may polish wording only — never score, grade, risks, or ranks.":
    "Valinnainen tekoälyavusteinen tulkinta voi viimeistellä sanamuotoa — ei koskaan pistettä, arvosanaa, riskejä tai sijoituksia.",
  "Coordinates are interpreted within the Nordic / Arctic / Iceland research envelope (lat 55–85°, lng −30–40°). Svalbard is inside; Greenland is mostly outside.":
    "Koordinaatit tulkitaan pohjoismaisen / arktisen / Islannin tutkimuskehyksen sisällä (lat 55–85°, lng −30–40°). Huippuvuoret kuuluvat kehykseen; Grönlanti jää pääosin sen ulkopuolelle.",
};

const LIMITATION_FI: Record<string, string> = {
  "Not a substitute for an on-site RF / sky-view survey or professional connectivity engineering.":
    "Ei korvaa paikan päällä tehtyä RF- / taivasnäkymäkatselmusta eikä ammattimaista yhteyssuunnittelua.",
  "Not live constellation telemetry, outage feeds, or a coverage SLA.":
    "Ei live-konstellaatiotelemetriaa, katkosyötteitä eikä peitto-SLA:ta.",
  "Not procurement, insurance, certification, or legal advice (including NIS2/CER).":
    "Ei hankinta-, vakuutus-, sertifiointi- tai oikeudellista neuvontaa (mukaan lukien NIS2/CER).",
  "EU-DEM terrain and Bittimittari (Finland) are shown separately and are not blended into the Signature score.":
    "EU-DEM-maasto ja Bittimittari (Suomi) näytetään erikseen, eikä niitä sekoiteta Signature-pisteeseen.",
  "Named Nordic weather observations or a labeled MET Norway forecast, and NOAA SWPC planetary K-index, when retrieved, are adjacent posture facts and are not blended into the Signature score.":
    "Nimetyt pohjoismaiset säähavainnot tai merkitty MET Norway -ennuste sekä NOAA SWPC -planetaarinen K-indeksi, kun ne haetaan, ovat viereisiä asentotietoja, eikä niitä sekoiteta Signature-pisteeseen.",
  "Recommendations are indicative outputs of an experimental intelligence framework.":
    "Suositukset ovat kokeellisen älykehikon suuntaa antavia tulosteita.",
};

const RATIONALE_FI: Record<string, string> = {
  "Documented multi-path or strong catalog basis at this latitude supports a higher assessment confidence.":
    "Dokumentoitu monipolkuinen tai vahva hakemistoperusta tällä leveysasteella tukee korkeampaa arviointiluottamusta.",
  "Usable catalog and profile inputs, with residual uncertainty from latitude, single-path setups, or incomplete site survey.":
    "Käyttökelpoiset hakemisto- ja profiilisyötteet, joihin jää epävarmuutta leveysasteesta, yhden polun kokoonpanoista tai puutteellisesta kohdekatselmuksesta.",
  "Sparse setup documentation, extreme latitude, or weak catalog fit — treat the Signature as exploratory.":
    "Niukka kokoonpanodokumentaatio, äärimmäinen leveysaste tai heikko hakemistosopivuus — käsittele Signaturea kokeellisena.",
};

const CHAIN_LABEL_FI: Record<string, string> = {
  "Operating environment": "Toimintaympäristö",
  "Relevant research": "Relevantti tutkimus",
  "Connectivity characteristics": "Yhteysominaisuudet",
  "GRYPS scoring factors": "GRYPS-pisteytystekijät",
  "Provider recommendation": "Toimittajasuositus",
};

const SOURCE_TITLE_FI: Record<string, string> = {
  "GRYPS Deterministic Signature Engine": "GRYPS-deterministinen Signature-moottori",
  "Providers (catalog confidence)": "Toimittajat (katalogiluottamus)",
  "EU-DEM terrain elevation": "EU-DEM-maastokorkeus",
  "Bittimittari broadband measurements": "Bittimittari-laajakaistamittaukset",
  "Orbital-class latency & geometry (reference)": "Rataluokan latenssi ja geometria (viite)",
  "Arctic satellite connectivity constraints": "Arktisen satelliittiyhteyden rajoitteet",
  "Connectivity resilience scoring": "Yhteysresilienssin pisteytys",
  "Forestry satellite connectivity (Finland)": "Metsätalouden satelliittiyhteys (Suomi)",
  "GRYPS Research Library": "GRYPS-tutkimuskirjasto",
};

const RESEARCH_LINK_FI: Record<string, string> = {
  "GRYPS Research Methodology": "GRYPS-tutkimusmenetelmä",
  "Mission scenarios": "Tehtäväskenaariot",
  "Research Library": "Tutkimuskirjasto",
  "Arctic connectivity notes": "Arktisen yhteyden muistiinpanot",
  "LEO · MEO · GEO reference": "LEO · MEO · GEO -viite",
  "Resilience scoring explainer": "Resilienssipisteytyksen selite",
  "Forestry connectivity (Finland)": "Metsätalouden yhteys (Suomi)",
  "Explore Connectivity Intelligence map": "Avaa Connectivity Intelligence -kartta",
};

const FRESHNESS_FI: Record<string, string> = {
  Model: "Malli",
  Catalog: "Hakemisto",
  Datasets: "Aineistot",
  Knowledge: "Tietopohja",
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

const CHAR_FI: Record<string, string> = {
  "GEO elevation is constrained; polar-capable LEO and narrowband matter more in the model":
    "GEO-elevaatio on rajoittunut; polaarikykyinen LEO ja kapeakaista merkitsevät mallissa enemmän",
  "Sub-Arctic latitude — LEO paths remain favourable; GEO is usable but elevation-sensitive":
    "Subarktinen leveysaste — LEO-polut pysyvät suotuisina; GEO on käyttökelpoinen mutta elevaatioherkkä",
  "Mid-high latitude — mixed LEO/GEO geometries are comparatively favourable in the model":
    "Keski-korkea leveysaste — sekoitetut LEO/GEO-geometriat ovat mallissa suhteellisen suotuisia",
  "No documented satellite path — characteristics assume zero primary connectivity":
    "Dokumentoitua satelliittipolkua ei ole — ominaisuudet olettavat nollan pääyhteyden",
  "Documented LEO + GEO mix — orbital-class diversity present":
    "Dokumentoitu LEO + GEO -sekoitus — rataluokan hajautus on läsnä",
  "LEO-only documented path(s) — throughput diversity possible; polar backup still relevant":
    "Vain LEO-dokumentoidut polut — siirtokapasiteetin hajautus mahdollinen; polaarivarapolku yhä relevantti",
  "GEO-centric documented path(s) — high-latitude primary risk if used alone":
    "GEO-keskeiset dokumentoidut polut — korkean leveysasteen pääpolkuriski, jos niitä käytetään yksin",
};

const RESEARCH_FI: Record<string, string> = {
  "Arctic / high-latitude research emphasises GEO elevation loss, polar LEO reach, and multi-orbit redundancy.":
    "Arktinen / korkean leveysasteen tutkimus korostaa GEO-elevaation menetystä, polaarista LEO-peittoa ja monirataista redundanssia.",
  "Nordic remote-ops research emphasises redundancy, operational dependency, and orbital-class trade-offs.":
    "Pohjoismainen etäoperaatiotutkimus korostaa redundanssia, operatiivista riippuvuutta ja rataluokan kompromisseja.",
};

const ENV_SUMMARY_RE =
  /^(.+) at ~([0-9.]+)°N \((.+)\)\. Latitude and mission profile set the geometric and operational context for scoring\.$/;
const SINGLE_PATH_RE = /^Single documented path \((.+)\) — correlated outage exposure$/;
const REC_SUMMARY_RE =
  /^Signature (\d+)\/100 · ([A-F])\. Model recommends (.+) as the leading fit for this evidence chain — indicative research output, not procurement advice\.$/;
const SCORE_SUMMARY_RE =
  /^Model v0\.4 scores Site Conditions \(0–20, fixed\) and Mitigation Quality \(0–80: documented catalog paths 0–35, provider catalog confidence 0–25, profile–autonomy alignment 0–20\), then applies hard caps\. This (.+) profile at ~([0-9.]+)°N with (\d+) documented provider\(s\) drives the Signature layers\.(?: Mission priorities \((.+)\) re-rank recommendations only\.)?$/;

function localizePriorities(raw: string): string {
  return raw
    .split(", ")
    .map((part) => {
      const id = part.trim().replace(/\s+/g, "_") as AdvisorPriorityId;
      return PRIORITY_LABELS[id]?.fi ?? part;
    })
    .join(", ");
}

export function localizeEvidenceAssumption(text: string, lang: Lang): string {
  if (lang !== "fi") return text;
  return ASSUMPTION_FI[text] ?? text;
}

export function localizeEvidenceLimitation(text: string, lang: Lang): string {
  if (lang !== "fi") return text;
  return LIMITATION_FI[text] ?? text;
}

export function localizeEvidenceRationale(text: string, lang: Lang): string {
  if (lang !== "fi") return text;
  return RATIONALE_FI[text] ?? text;
}

export function localizeEvidenceChainLabel(label: string, lang: Lang): string {
  if (lang !== "fi") return label;
  return CHAIN_LABEL_FI[label] ?? label;
}

export function localizeEvidenceSourceTitle(title: string, lang: Lang): string {
  if (lang !== "fi") return title;
  return SOURCE_TITLE_FI[title] ?? title;
}

export function localizeResearchLink(label: string, lang: Lang): string {
  if (lang !== "fi") return label;
  return RESEARCH_LINK_FI[label] ?? label;
}

const FRESHNESS_VALUE_FI: Record<string, string> = {
  "Providers · Model v0.4 catalog confidence": "Toimittajat · mallin v0.4 katalogiluottamus",
  "EU-DEM on demand · Bittimittari for FI municipality seeds":
    "EU-DEM tarvittaessa · Bittimittari suomalaisille kuntasiemenille",
  "GRYPS Knowledge + Research Library · editorial 2026":
    "GRYPS Knowledge + Research Library · toimituksellinen 2026",
  "Catalog snapshot · Model v0.4 weights": "Hakemiston tilannekuva · mallin v0.4 painot",
  "On-demand sample · ~25 m DEM": "Tarvittaessa haettu näyte · ~25 m DEM",
  "Municipality aggregates · Finland only": "Kuntakohtaiset aggregaatit · vain Suomi",
  "Static reference bands · not site measurements": "Staattiset viitekaistat · ei kohdemittauksia",
  "Editorial research note · 2026": "Toimituksellinen tutkimusmuistiinpano · 2026",
  "Aligned to Model v0.4": "Kohdistettu malliin v0.4",
  "Curated set · Model v0.4 Signatures": "Kuratoitu joukko · mallin v0.4 Signaturet",
};

const ATTRIBUTION_FI: Record<string, string> = {
  "GRYPS R&D · Model v0.4": "GRYPS T&K · malli v0.4",
  "GRYPS curated public-knowledge index — no commercial relationships":
    "GRYPS:n kuratoitu julkisen tiedon hakemisto — ei kaupallisia suhteita",
  "Copernicus / EEA via OpenTopoData — EU-funded Copernicus data":
    "Copernicus / EEA OpenTopoDatan kautta — EU:n rahoittama Copernicus-aineisto",
  "Traficom (Finland) · CC BY 4.0": "Traficom (Suomi) · CC BY 4.0",
  "Public industry / orbital-mechanics conventions": "Julkiset toimiala- / ratamekaniikkakäytännöt",
  "GRYPS Knowledge · research prototype notes":
    "GRYPS Knowledge · tutkimusprototyypin muistiinpanot",
  "GRYPS Knowledge · Model v0.4 explainer": "GRYPS Knowledge · mallin v0.4 selite",
  "GRYPS Knowledge": "GRYPS Knowledge",
  "Curated Connectivity Intelligence assessments": "Kuratoidut Connectivity Intelligence -arviot",
};

export function localizeFreshnessKey(key: string, lang: Lang): string {
  if (lang !== "fi") return key;
  return FRESHNESS_FI[key] ?? key;
}

export function localizeFreshnessValue(value: string, lang: Lang): string {
  if (lang !== "fi") return value;
  if (FRESHNESS_VALUE_FI[value]) return FRESHNESS_VALUE_FI[value];
  const model = value.match(/^(.+) \((.+)\)$/);
  if (model && /deterministic/.test(model[2])) {
    return `${model[1]} (${model[2].replace("deterministic", "deterministinen")})`;
  }
  return value;
}

export function localizeSourceAttribution(text: string, lang: Lang): string {
  if (lang !== "fi") return text;
  return ATTRIBUTION_FI[text] ?? text;
}

export function localizeEvidenceMethodology(summary: string, lang: Lang): string {
  return localizeMethodologyBlurb(summary, lang);
}

export function localizeEvidenceTheme(theme: string, lang: Lang): string {
  return localizeEnvironmentTheme(theme, lang);
}

export function localizeEvidenceChainSummary(summary: string, lang: Lang): string {
  if (lang !== "fi") return summary;
  if (RESEARCH_FI[summary]) return RESEARCH_FI[summary];
  const env = summary.match(ENV_SUMMARY_RE);
  if (env) {
    const theme = localizeEnvironmentTheme(env[1], "fi");
    const sector = SECTOR_FI[env[3]] ?? env[3];
    return `${theme} noin ${env[2]}°N (${sector}). Leveysaste ja tehtäväprofiili asettavat geometrisen ja operatiivisen kontekstin pisteytykselle.`;
  }
  const rec = summary.match(REC_SUMMARY_RE);
  if (rec) {
    const fit = rec[3] === "ranked backup options" ? "sijoitetut varavaihtoehdot" : rec[3];
    return `Signature ${rec[1]}/100 · ${rec[2]}. Malli suosittelee ${fit} tämän näyttöketjun johtavaksi sopivuudeksi — suuntaa antava tutkimustulos, ei hankintaneuvontaa.`;
  }
  const scoring = summary.match(SCORE_SUMMARY_RE);
  if (scoring) {
    const sector = SECTOR_FI[scoring[1]] ?? scoring[1];
    const priorities = scoring[4]
      ? ` Tehtävän prioriteetit (${localizePriorities(scoring[4])}) sijoittavat vain suositukset uudelleen.`
      : "";
    return (
      `Malli v0.4 pisteyttää paikan olosuhteet (0–20, kiinteä) ja lievennyksen laadun (0–80: dokumentoidut hakemistopolut 0–35, toimittajan katalogiluottamus 0–25, profiilin ja autonomian linjaus 0–20) ja soveltaa sitten kovia kattoja.` +
      ` Tämä ${sector}-profiili noin ${scoring[2]}°N, ${scoring[3]} dokumentoitua hakemistopolkua, ajaa Signaturen kerrokset.` +
      priorities
    );
  }
  const bits = summary.replace(/\.$/, "").split(". ");
  const localized = bits.map((bit) => {
    if (CHAR_FI[bit]) return CHAR_FI[bit];
    const single = bit.match(SINGLE_PATH_RE);
    if (single) return `Yksi dokumentoitu polku (${single[1]}) — korreloitu katkosaltistus`;
    return bit;
  });
  if (localized.some((bit, i) => bit !== bits[i])) return localized.join(". ") + ".";
  return summary;
}
