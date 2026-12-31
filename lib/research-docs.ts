/**
 * Prototype Research Quality — shared documentation for credibility,
 * provenance, versioning, and explicit limitations.
 */

import { SCORING_ENGINE, METHODOLOGY_VERSION, METHODOLOGY_LABEL } from "@/lib/model-constants";

export { METHODOLOGY_VERSION, METHODOLOGY_LABEL };

export const METHODOLOGY_RELEASED = "2026-09-11";

export const PROTOTYPE_DISCLAIMER_EN =
  "GRYPS is an experimental research prototype. Results are indicative and should not be interpreted as commercial procurement advice, coverage certification, or engineering advice.";

export const PROTOTYPE_DISCLAIMER_FI =
  "GRYPS on kokeellinen tutkimusprototyyppi. Tulokset ovat suuntaa-antavia, eikä niitä tule tulkita kaupallisena hankintaneuvontana, kattavuussertifiointina tai teknisena neuvontana.";

/** Results line only — use when the page already states GRYPS is an experimental research prototype. */
export const PROTOTYPE_RESULTS_DISCLAIMER_EN =
  "Results are indicative and should not be interpreted as commercial procurement advice, coverage certification, or engineering advice.";

export const PROTOTYPE_RESULTS_DISCLAIMER_FI =
  "Tulokset ovat suuntaa-antavia, eikä niitä tule tulkita kaupallisena hankintaneuvontana, kattavuussertifiointina tai teknisena neuvontana.";

export type ResearchDocId =
  | "research-prototype"
  | "methodology"
  | "research"
  | "knowledge"
  | "data-sources"
  | "assumptions"
  | "limitations"
  | "changelog";

export const RESEARCH_DOC_NAV: {
  id: ResearchDocId;
  href: string;
  en: string;
  fi: string;
}[] = [
  {
    id: "research-prototype",
    href: "/research-prototype",
    en: "Research & Prototype",
    fi: "Tutkimus ja prototyyppi",
  },
  { id: "methodology", href: "/methodology", en: "Methodology", fi: "Menetelmä" },
  { id: "research", href: "/research", en: "Research Library", fi: "Tutkimuskirjasto" },
  { id: "knowledge", href: "/knowledge", en: "Evidence", fi: "Näyttö" },
  { id: "data-sources", href: "/data-sources", en: "Data sources", fi: "Datalähteet" },
  { id: "assumptions", href: "/assumptions", en: "Assumptions", fi: "Oletukset" },
  { id: "limitations", href: "/limitations", en: "Limitations", fi: "Rajoitteet" },
  { id: "changelog", href: "/changelog", en: "Changelog", fi: "Muutosloki" },
];

export type DataProvenanceRecord = {
  id: string;
  name: string;
  nameFi: string;
  source: string;
  sourceFi: string;
  dateAccessed: string;
  dataType: string;
  dataTypeFi: string;
  howUsed: string;
  howUsedFi: string;
  url?: string;
  license?: string;
};

/** Important datasets and references with provenance fields. */
export const DATA_PROVENANCE: DataProvenanceRecord[] = [
  {
    id: "model-v04",
    name: "Deterministic Signature engine",
    nameFi: "Deterministinen Signature-moottori",
    source:
      "GRYPS R&D — Model v0.4 scoring rules (Site Conditions + Mitigation Quality: documented catalog paths, provider catalog confidence, profile–autonomy alignment, hard caps)",
    sourceFi:
      "GRYPS T&K — mallin v0.4 pisteytyssäännöt (Paikan olosuhteet + Lievennyksen laatu: dokumentoidut hakemistopolut, toimittajan hakemistoluottamus, profiili–autonomia, kovat katot)",
    dateAccessed: "2026-10-13",
    dataType: "Internal research model / reproducible algorithm",
    dataTypeFi: "Sisäinen tutkimusmalli / toistettava algoritmi",
    howUsed:
      "Produces the 0–100 Resilience Signature, grade, risks, and ranked options. Optional AI-assisted interpretation never changes these numbers.",
    howUsedFi:
      "Tuottaa 0–100 Resilience Signaturen, arvosanan, riskit ja sijoitetut vaihtoehdot. Valinnainen tekoälyavusteinen tulkinta ei koskaan muuta näitä lukuja.",
    url: "/methodology",
  },
  {
    id: "provider-catalog",
    name: "Providers (catalog confidence)",
    nameFi: "Toimittajat (hakemistoluottamus)",
    source:
      "GRYPS curated public-knowledge index — no commercial relationships with listed operators",
    sourceFi:
      "GRYPS:n kuratoima julkisen tiedon hakemisto — ei kaupallisia suhteita listattuihin operaattoreihin",
    dateAccessed: "2026-09-11",
    dataType: "Editorial catalog / research heuristic",
    dataTypeFi: "Toimituksellinen hakemisto / tutkimusheuristiikka",
    howUsed:
      "Supplies orbital class and catalog confidence for provider confidence scoring and recommendation ranking. Confidence = assessment/data basis, not availability %.",
    howUsedFi:
      "Antaa rataluokan ja hakemistoluottamuksen toimittajaluottamuksen pisteytykseen ja suositusjärjestykseen. Luottamus = arvioinnin/dataperusta, ei saatavuus-%.",
    url: "/providers",
  },
  {
    id: "eu-dem",
    name: "EU-DEM terrain elevation",
    nameFi: "EU-DEM maaston korkeus",
    source: "Copernicus / EEA EU-DEM via OpenTopoData — EU-funded Copernicus data and information",
    sourceFi: "Copernicus / EEA EU-DEM OpenTopoDatan kautta — EU:n rahoittama Copernicus-data",
    dateAccessed: "2026-09 (on-demand per assessment)",
    dataType: "Digital elevation model (~25 m)",
    dataTypeFi: "Digitaalinen korkeusmalli (~25 m)",
    howUsed:
      "Shown as separate terrain evidence (elevation / variance). Not blended into the 0–100 Signature score.",
    howUsedFi:
      "Näytetään erillisenä maastonäyttönä (korkeus / vaihtelu). Ei sekoiteta 0–100 Signature-pisteeseen.",
    license: "Copernicus / EEA terms",
  },
  {
    id: "bittimittari",
    name: "Bittimittari broadband measurements",
    nameFi: "Bittimittari-laajakaistamittaukset",
    source: "Traficom (Finland) Bittimittari municipality aggregates",
    sourceFi: "Traficom (Suomi) Bittimittari-kunta-aggregaatit",
    dateAccessed: "2026 — seeded Finnish municipality sites",
    dataType: "Public measurement aggregates (download / latency)",
    dataTypeFi: "Julkiset mittausaggregaatit (lataus / latenssi)",
    howUsed:
      "Reference evidence for Finnish seeded sites only. Not applied to ad-hoc Nordic coordinates; not blended into the Signature score.",
    howUsedFi:
      "Viitenäyttö vain Suomen siemenkohteille. Ei sovelleta vapaisiin pohjoismaisiin koordinaatteihin; ei sekoiteta Signature-pisteeseen.",
    license: "CC BY 4.0",
  },
  {
    id: "fmi-weather",
    name: "FMI weather observations",
    nameFi: "FMI-säähavainnot",
    source: "Finnish Meteorological Institute open data WFS — weather simple observations",
    sourceFi: "Ilmatieteen laitoksen avoin data WFS — yksinkertaiset säähavainnot",
    dateAccessed: "2026-12-29 (on-demand per assessment)",
    dataType: "Nearest Finnish station snapshot (temperature, wind, 1 h precipitation, snow depth)",
    dataTypeFi: "Lähimmän Suomen aseman tilannekuva (lämpötila, tuuli, 1 h sade, lumensyvyys)",
    howUsed:
      "Adjacent site-posture fact when a Finnish station is returned within 80 km. Not a Model v0.4 score input, not live RF, and not a site survey. Missing series stay missing.",
    howUsedFi:
      "Viereinen kohdeasennon fakta, kun suomalainen asema palautuu 80 km säteellä. Ei mallin v0.4 syötettä, ei live-RF:ää eikä kohdekatselmusta. Puuttuva sarja jää puuttumaan.",
    url: "https://en.ilmatieteenlaitos.fi/open-data",
    license: "CC BY 4.0",
  },
  {
    id: "smhi-weather",
    name: "SMHI weather observations",
    nameFi: "SMHI-säähavainnot",
    source: "Swedish Meteorological and Hydrological Institute open data metobs — latest hour",
    sourceFi: "Ruotsin ilmatieteen ja hydrologian laitoksen avoin metobs-data — viimeisin tunti",
    dateAccessed: "2026-12-29 (on-demand per assessment)",
    dataType: "Nearest Swedish station snapshot (temperature, wind, 1 h precipitation)",
    dataTypeFi: "Lähimmän Ruotsin aseman tilannekuva (lämpötila, tuuli, 1 h sade)",
    howUsed:
      "Adjacent site-posture fact when a Swedish station is returned within 80 km. Not a Model v0.4 score input, not live RF, and not a site survey.",
    howUsedFi:
      "Viereinen kohdeasennon fakta, kun ruotsalainen asema palautuu 80 km säteellä. Ei mallin v0.4 syötettä, ei live-RF:ää eikä kohdekatselmusta.",
    url: "https://opendata-download-metobs.smhi.se/api",
    license: "CC BY 4.0",
  },
  {
    id: "vedur-weather",
    name: "Icelandic Met Office weather observations",
    nameFi: "Islannin ilmatieteen laitoksen säähavainnot",
    source: "Veðurstofa Íslands weather API — latest hourly AWS observations",
    sourceFi: "Veðurstofa Íslands -säähavaintorajapinta — viimeisimmät tuntihavainnot",
    dateAccessed: "2026-12-29 (on-demand per assessment)",
    dataType: "Nearest Icelandic station snapshot (temperature, wind, precipitation)",
    dataTypeFi: "Lähimmän islantilaisen aseman tilannekuva (lämpötila, tuuli, sade)",
    howUsed:
      "Adjacent site-posture fact for Icelandic pins when a station is returned within 80 km. Not a Model v0.4 score input, not live RF, and not a site survey.",
    howUsedFi:
      "Viereinen kohdeasennon fakta Islannin pisteille, kun asema palautuu 80 km säteellä. Ei mallin v0.4 syötettä, ei live-RF:ää eikä kohdekatselmusta.",
    url: "https://api.vedur.is/weather/",
    license: "CC BY 4.0",
  },
  {
    id: "met-norway-forecast",
    name: "MET Norway Locationforecast",
    nameFi: "MET Norway Locationforecast",
    source: "MET Norway Locationforecast 2.0 compact — point forecast",
    sourceFi: "MET Norway Locationforecast 2.0 compact — piste-ennuste",
    dateAccessed: "2026-12-29 (on-demand per assessment)",
    dataType: "Point forecast for the pin (temperature, wind, next-hour precipitation)",
    dataTypeFi: "Piste-ennuste pinille (lämpötila, tuuli, seuraavan tunnin sade)",
    howUsed:
      "Used only when no named national observation is retrieved within 80 km. Labeled as forecast, not a station observation. Not a Model v0.4 score input.",
    howUsedFi:
      "Käytetään vain, kun nimettyä kansallista havaintoa ei haeta 80 km säteellä. Merkitään ennusteeksi, ei aseman havainnoksi. Ei mallin v0.4 syötettä.",
    url: "https://api.met.no/weatherapi/locationforecast/2.0/documentation",
    license: "CC BY 4.0",
  },
  {
    id: "noaa-kp",
    name: "NOAA SWPC planetary K-index",
    nameFi: "NOAA SWPC planetaarinen K-indeksi",
    source: "NOAA Space Weather Prediction Center planetary K-index JSON",
    sourceFi: "NOAA Space Weather Prediction Centerin planetaarinen K-indeksi JSON",
    dateAccessed: "2026-12-29 (on-demand per assessment)",
    dataType: "Global geomagnetic index snapshot",
    dataTypeFi: "Globaalin geomagneettisen indeksin tilannekuva",
    howUsed:
      "Adjacent site-posture fact. Planetary Kp is not a site RF measurement and is not a Model v0.4 score input.",
    howUsedFi:
      "Viereinen kohdeasennon fakta. Planetaarinen Kp ei ole kohteen RF-mittaus eikä mallin v0.4 syöte.",
    url: "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json",
  },
  {
    id: "orbital-reference",
    name: "Orbital-class latency & geometry",
    nameFi: "Rataluokan latenssi ja geometria",
    source: "Public industry / orbital-mechanics conventions (LEO / MEO / GEO design-class bands)",
    sourceFi:
      "Julkiset toimiala- / kiertoratamekaniikan käytännöt (LEO / MEO / GEO -suunnitteluluokan kaistat)",
    dateAccessed: "2026-09-11",
    dataType: "Static reference commentary",
    dataTypeFi: "Staattinen viitekommentti",
    howUsed:
      "Labels typical latency and elevation characteristics on options. Not site measurements or provider SLAs.",
    howUsedFi:
      "Merkitsee tyypilliset latenssi- ja elevaatio-ominaisuudet vaihtoehdoille. Ei kohdemittauksia eikä toimittajan SLA:ita.",
    url: "/knowledge/leo-vs-meo-vs-geo-remote-operations",
  },
  {
    id: "research-library",
    name: "Research Library assessments",
    nameFi: "Research Library -arviot",
    source: "GRYPS curated Connectivity Intelligence assessments (examples + seed sites)",
    sourceFi: "GRYPS:n kuratoimat Connectivity Intelligence -arviot (esimerkit + siemenkohteet)",
    dateAccessed: "2026-09-11",
    dataType: "Illustrative research scenarios with real coordinates",
    dataTypeFi: "Havainnollistavia tutkimusskenaarioita todellisilla koordinaateilla",
    howUsed:
      "Public research portfolio. Same Model v0.4 engine as the Advisor — not customer cases or live RF monitoring.",
    howUsedFi:
      "Julkinen tutkimusportfolio. Sama malli v0.4 kuin Advisorissa — ei asiakastarinoita eikä live-RF-seurantaa.",
    url: "/research",
  },
];

export type AssumptionItem = { en: string; fi: string };

export const RESEARCH_ASSUMPTIONS: AssumptionItem[] = [
  {
    en: "Clear sky-view and correct antenna installation are assumed unless contradicted by separate terrain evidence.",
    fi: "Selkeä taivasnäkymä ja oikea antenniasennus oletetaan, ellei erillinen maastonäyttö toisin osoita.",
  },
  {
    en: "Provider catalog confidence is a research heuristic, not a measured site availability rate or SLA.",
    fi: "Toimittajahakemiston luottamus on tutkimusheuristiikka, ei mitattu kohteen saatavuus tai SLA.",
  },
  {
    en: "Coordinates are interpreted inside the Nordic / Arctic / Iceland research envelope (lat 55–85°, lng −30–40°). Svalbard is inside that box. Greenland is mostly west of −30° and stays outside, except a thin east-coast slice.",
    fi: "Koordinaatit tulkitaan Pohjoismaiden / arktisen alueen / Islannin tutkimuskehyksessä (lat 55–85°, lng −30–40°). Huippuvuoret kuuluvat kehykseen. Grönlanti jää pääosin −30°:n länsipuolelle eikä kuulu kehykseen, lukuun ottamatta kapeaa itärannikon kaistaa.",
  },
  {
    en: "Mission priorities re-rank recommendations only; they do not change the Signature score.",
    fi: "Tehtävän prioriteetit järjestävät vain suositukset uudelleen; ne eivät muuta Signature-pistettä.",
  },
  {
    en: "Optional language-model text may polish the recommendation paragraph only — never score, grade, risks, or ranks.",
    fi: "Valinnainen kielimalliteksti voi viimeistellä vain suosituskappaleen — ei koskaan pistettä, arvosanaa, riskejä tai sijoituksia.",
  },
  {
    en: "Orbital-class latency bands are design-class reference values, not live telemetry for a named site.",
    fi: "Rataluokan latenssikaistat ovat suunnitteluluokan viitearvoja, eivät live-telemetriaa nimetylle kohteelle.",
  },
  {
    en: "Research Library and mission scenarios are illustrative operating profiles, not customer projects or procurement dossiers.",
    fi: "Research Library ja tehtäväskenaariot ovat havainnollistavia toimintaprofiileja, eivät asiakasprojekteja tai hankinta-aineistoja.",
  },
  {
    en: "Local RF interference is not modeled; significant EMI requires an on-site RF survey. Space-weather effects (e.g. polar cap absorption, geomagnetic storms) are out of scope for the deterministic Signature.",
    fi: "Paikallista RF-häiriötä ei mallinneta; merkittävä EMI edellyttää paikan päällä tehtävää RF-mittausta. Avaruussään vaikutukset (esim. polaarikorkeuden absorptio, geomagneettiset myrskyt) ovat deterministisen Signaturen ulkopuolella.",
  },
];

export const RESEARCH_LIMITATIONS: AssumptionItem[] = [
  {
    en: PROTOTYPE_DISCLAIMER_EN,
    fi: PROTOTYPE_DISCLAIMER_FI,
  },
  {
    en: "Not a substitute for an on-site RF / sky-view survey or professional connectivity engineering.",
    fi: "Ei korvaa paikan päällä tehtävää RF- tai taivasnäkymämittausta eikä ammattimaista yhteyssuunnittelua.",
  },
  {
    en: "Not live constellation telemetry, outage feeds, congestion simulation, or a coverage SLA.",
    fi: "Ei reaaliaikaista konstellaatiotelemetriaa, häiriösyötteitä, ruuhkasimulaatiota eikä kattavuus-SLA:ta.",
  },
  {
    en: "Not insurance, certification, legal advice (including NIS2/CER), or a commercial brokerage of terminals or airtime.",
    fi: "Ei vakuutusta, sertifiointia, oikeudellista neuvontaa (mukaan lukien NIS2/CER) eikä terminaalien tai airtimen kaupallista välitystä.",
  },
  {
    en: "EU-DEM terrain and Bittimittari (Finland) are shown separately and are not blended into the Signature score.",
    fi: "EU-DEM-maasto ja Bittimittari (Suomi) näytetään erikseen eikä sekoiteta Signature-pisteeseen.",
  },
  {
    en: "Named FMI, SMHI, and Icelandic Met Office weather observations, a labeled MET Norway forecast when observations are missing, and NOAA SWPC planetary K-index, when retrieved, are adjacent posture facts and are not blended into the Signature score. Icing is not retrieved.",
    fi: "Nimetyt FMI-, SMHI- ja Islannin ilmatieteen laitoksen säähavainnot, merkitty MET Norway -ennuste kun havaintoja ei ole, ja NOAA SWPC -planetaarinen K-indeksi näytetään haettuina viereisinä asentofaktoina eikä niitä sekoiteta Signature-pisteeseen. Jäätämistä ei haeta.",
  },
  {
    en: "Local RF interference is not modeled; significant EMI requires an on-site RF survey. Space-weather effects on HF/satcom at high latitude are not scored.",
    fi: "Paikallista RF-häiriötä ei mallinneta; merkittävä EMI edellyttää paikan päällä tehtävää RF-mittausta. Avaruussään vaikutuksia HF-/satcom-yhteyksiin korkeilla leveysasteilla ei pisteytetä.",
  },
  {
    en: "Research Workspace saves assessments in the local browser only — not a cloud customer account or CRM.",
    fi: "Research Workspace tallentaa arviot vain paikalliseen selaimeen — ei pilviasiakastiliä eikä CRM:ää.",
  },
  {
    en: "Non-commercial R&D: no company, no revenue, not for sale.",
    fi: "Ei-kaupallinen T&K: ei yritystä, ei tuloja, ei myynnissä.",
  },
];

export type ChangelogEntry = {
  version: string;
  date: string;
  title: string;
  titleFi: string;
  items: { en: string; fi: string }[];
  scoringEngine?: string;
};

/** Methodology / prototype evolution — demonstrates how the research model advances. */
export const METHODOLOGY_CHANGELOG: ChangelogEntry[] = [
  {
    version: "v0.6.1",
    date: "2026-11-19",
    title: "First-screen mining reference + model register",
    titleFi: "Ensimmäisen näytön kaivosviite + mallirekisteri",
    scoringEngine: SCORING_ENGINE,
    items: [
      {
        en: "Freeze homepage reference scenario: remote-operated mining at 67.0°N 26.0°E (Starlink + Iridium) — engine Score 83 · Grade B from Model v0.4; Lapland forestry remains Research Library pedagogy.",
        fi: "Kotisivun viiteskenaario lukittu: etäohjattu kaivos 67.0°N 26.0°E (Starlink + Iridium) — moottorin Score 83 · Grade B mallista v0.4; Lapin metsätalous jää Research Library -pedagogiaksi.",
      },
      {
        en: "Four-line model register on the Signature card (computes / does not observe / does not decide / reproducibility); links to /limitations. Advisor CTA prefills the same HERO_DEMO_INPUT.",
        fi: "Nelirivinen mallirekisteri Signature-kortilla (laskee / ei havainnoi / ei päätä / toistettavuus); linkki /limitations-sivulle. Advisor-CTA täyttää saman HERO_DEMO_INPUT-syötteen.",
      },
      {
        en: "Acceptance: landing and Advisor must match score, grade, top risk, ranked options, and scoring engine label (deterministic-v0.4).",
        fi: "Hyväksyntä: landing ja Advisor vastaavat pisteen, arvosanan, pääriskin, sijoitettujen vaihtoehtojen ja pisteytysmoottorin tunnisteen (deterministic-v0.4) osalta.",
      },
    ],
  },
  {
    version: "v0.6",
    date: "2026-10-13",
    title: "Two-layer Signature (Model v0.4)",
    titleFi: "Kaksikerroksinen Signature (malli v0.4)",
    scoringEngine: SCORING_ENGINE,
    items: [
      {
        en: "Split score into Site Conditions (fixed) and Mitigation Quality (actionable); composite always shown with both layers.",
        fi: "Piste jaettu Paikan olosuhteisiin (kiinteä) ja Lievennyksen laatuun (hallittavissa); yhdistelmä näytetään aina molempien kerrosten kanssa.",
      },
      {
        en: "Reweight mitigation factors (35 / 25 / 20) via ratio remap of v0.3 inputs; grade bands A≥85 · B 70–84 · C 55–69 · D 40–54 · F <40.",
        fi: "Lievennystekijöiden uudelleenpainotus (35 / 25 / 20) v0.3-syötteiden suhdemapilla; arvosanakaistat A≥85 · B 70–84 · C 55–69 · D 40–54 · F <40.",
      },
      {
        en: "Confidence ranges from evidence band; Layer-B levers; adjacent evidence panel (EU-DEM excluded from 0–100).",
        fi: "Luottamusvälit näyttökaistasta; Layer-B-vivut; viereinen näyttöpaneeli (EU-DEM pois 0–100:sta).",
      },
      {
        en: "AI-assisted interpretation becomes opt-in; Art. 50 disclosure moved off the score badge.",
        fi: "Tekoälyavusteinen tulkinta opt-in; Art. 50 -ilmoitus pois pistebadgesta.",
      },
    ],
  },
  {
    version: "v0.5",
    date: METHODOLOGY_RELEASED,
    title: "Portfolio / Demonstration Layer",
    titleFi: "Portfolio- / demonstraatiokerros",
    scoringEngine: "deterministic-v0.3",
    items: [
      {
        en: "Portfolio case study: problem, research question, approach, live prototype links, learnings, and explicit non-production limits.",
        fi: "Portfoliocase study: ongelma, tutkimuskysymys, lähestymistapa, live-prototyyppilinkit, opit ja eksplisiittiset ei-tuotantorajat.",
      },
      {
        en: "Demonstration framing for AI / digital solutions / automation / business-analyst roles — not monetization.",
        fi: "Demonstraatiokehys AI- / digiratkaisu- / automaatio- / business analyst -rooleihin — ei kaupallistamista.",
      },
      {
        en: "Public Research & Prototype posture page; commercial features remain outside current scope. Detailed project-control notes stay out of the product UI.",
        fi: "Julkinen Tutkimus ja prototyyppi -asemasivu; kaupalliset ominaisuudet pysyvät nykyisen laajuuden ulkopuolella. Yksityiskohtaiset projektinhallintamuistiinpanot eivät ole tuote-UI:ssa.",
      },
    ],
  },
  {
    version: "v0.4",
    date: METHODOLOGY_RELEASED,
    title: "Prototype Research Quality",
    titleFi: "Prototyypin tutkimuksen laatu",
    /** Historical methodology layer — scoring engine at that time was still v0.3. */
    scoringEngine: "deterministic-v0.3",
    items: [
      {
        en: "Formal research documentation set: methodology, data sources, assumptions, limitations, changelog.",
        fi: "Muodollinen tutkimusdokumentaatio: menetelmä, datalähteet, oletukset, rajoitteet, muutosloki.",
      },
      {
        en: "Data provenance records (source, date accessed, type, how GRYPS uses it).",
        fi: "Datan alkuperätietueet (lähde, käyttöönottopäivä, tyyppi, miten GRYPS käyttää).",
      },
      {
        en: "Explicit prototype disclaimer: indicative research — not procurement, certification, or engineering advice.",
        fi: "Eksplisiittinen prototyyppivaroitus: suuntaa-antava tutkimus — ei hankinta, sertifiointi tai tekninen neuvonta.",
      },
      {
        en: "Research Workspace, mission scenarios, and evidence chain remain non-commercial analytical surfaces.",
        fi: "Research Workspace, tehtäväskenaariot ja näyttöketju pysyvät ei-kaupallisina analyyttisinä pintoina.",
      },
    ],
  },
  {
    version: "v0.3",
    date: "2026-Q1–Q3",
    title: "Deterministic Signature + Advisor Intelligence",
    titleFi: "Deterministinen Signature + Advisor-äly",
    scoringEngine: "deterministic-v0.3",
    items: [
      {
        en: "Scoring engine deterministic-v0.3 / gryps-signature-v0.3: redundancy, latitude, operational profile, provider confidence, hard caps.",
        fi: "Pisteytysmoottori deterministic-v0.3 / gryps-signature-v0.3: redundanssi, leveysaste, toimintaprofiili, toimittajaluottamus, kovat katot.",
      },
      {
        en: "Advisor Intelligence: recommendation package, score explanations, mission priorities, provider comparison.",
        fi: "Advisor-äly: suosituspaketti, pisteiden selitykset, tehtävän prioriteetit, toimittajavertailu.",
      },
      {
        en: "Evidence chain: environment → research → characteristics → scoring → recommendation.",
        fi: "Näyttöketju: ympäristö → tutkimus → ominaisuudet → pisteytys → suositus.",
      },
      {
        en: "Research Library, Connectivity Intelligence map, mission scenarios, local Research Workspace.",
        fi: "Research Library, Connectivity Intelligence -kartta, tehtäväskenaariot, paikallinen Research Workspace.",
      },
    ],
  },
  {
    version: "v0.2",
    date: "2025–2026",
    title: "Assessment-first product language",
    titleFi: "Arviointi ensin -tuotekieli",
    items: [
      {
        en: "Canonical CTA: Generate Resilience Signature; confidence ≠ availability; claim hygiene.",
        fi: "Kanoninen CTA: Luo Resilience Signature; luottamus ≠ saatavuus; väitehygienia.",
      },
      {
        en: "MapLibre ops console, Providers catalog, knowledge notes, Advisor funnel (abbreviated → unlock).",
        fi: "MapLibre-ops-konsoli, Toimittajat-hakemisto, tietomuistiinpanot, Advisor-suppilo (lyhennetty → avaus).",
      },
    ],
  },
  {
    version: "v0.1",
    date: "2025",
    title: "Initial research prototype",
    titleFi: "Ensimmäinen tutkimusprototyyppi",
    items: [
      {
        en: "First Nordic/Arctic connectivity resilience scoring explorations and non-commercial R&D posture.",
        fi: "Ensimmäiset Pohjoismaiden/arktisen yhteysresilienssin pisteytyskokeilut ja ei-kaupallinen T&K-asema.",
      },
    ],
  },
];
