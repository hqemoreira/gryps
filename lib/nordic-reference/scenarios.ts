/**
 * Phase 1 Nordic reference scenarios.
 * Public records, stored EU-DEM samples, and explicit assumptions.
 * Model v0.4 is asked only for the latitude Site Conditions layer.
 * A full 0–100 Signature is not published: provider paths are not public measurements.
 */

import { scoreDeterministic } from "@/lib/deterministic-score";
import {
  IVALO_RAYS,
  IVALO_SITE_ELEVATION_M,
  KITTILA_RAYS,
  KITTILA_SITE_ELEVATION_M,
  ELEVATION_SAMPLED,
} from "@/lib/nordic-reference/elevation-samples";
import { buildTerrainProfile, type TerrainProfile } from "@/lib/nordic-reference/terrain-profile";
import { geoElevationDeg, haversineM, type LatLng } from "@/lib/terrain-geometry";
export const REFERENCE_UPDATED = "2026-11-26";

export type EvidenceLabel =
  "public-record" | "calculated" | "assumption" | "illustrative" | "unknown" | "modelled";

export type ReferenceSlug = "lapland-mining" | "north-sea-offshore" | "nordic-grid-substation";

export type Bilingual = { en: string; fi: string };

export type Fact = {
  label: Bilingual;
  value: Bilingual;
  kind: EvidenceLabel;
  note: Bilingual;
};

export type SourceRef = {
  name: string;
  publisher: string;
  url: string;
  usedFor: Bilingual;
};

export type ReferenceScenario = {
  slug: ReferenceSlug;
  title: Bilingual;
  place: Bilingual;
  purpose: Bilingual;
  context: Bilingual;
  coordinatesLabel: string;
  crs: string;
  facts: Fact[];
  profile: TerrainProfile | null;
  conditionsPoints: number;
  conditionsMax: number;
  conditionsBand: string;
  architecture: Bilingual[];
  uncertainties: Bilingual[];
  limitations: Bilingual[];
  reproducibility: Bilingual;
  sources: SourceRef[];
  advisorHref: string;
  updated: string;
};

const KITTILA: LatLng = { lat: 67.91388889, lng: 25.4 };
/** Kittilä wooden church, published on Wikivoyage — municipal-centre proxy, not a road distance. */
const KITTILA_CHURCH: LatLng = { lat: 67.666, lng: 24.887 };
/** OSM way 379937972 centroid. */
const IVALO: LatLng = { lat: 68.6554355, lng: 27.5830545 };
/** Norwegian Offshore Directorate, Troll A, ED50 degrees as published. */
const TROLL_A_ED50: LatLng = {
  lat: 60 + 38 / 60 + 44.3 / 3600,
  lng: 3 + 43 / 60 + 35.38 / 3600,
};
/** Wikidata Q1774322, WGS84. */
const MONGSTAD: LatLng = { lat: 60.81342778, lng: 5.029225 };

function metres(n: number): string {
  return `${Math.round(n)} m`;
}

function kmSameDatum(metresDist: number): string {
  return `${(metresDist / 1000).toFixed(1)} km`;
}

function bandWord(band: string): Bilingual {
  const words: Record<string, Bilingual> = {
    mild: { en: "mild", fi: "leuto" },
    moderate: { en: "moderate", fi: "kohtalainen" },
    harsh: { en: "harsh", fi: "ankara" },
    extreme: { en: "extreme", fi: "äärimmäinen" },
  };
  return words[band] ?? { en: band, fi: band };
}

function kmMixedDatum(metresDist: number): string {
  return `${Math.round(metresDist / 1000)} km`;
}

function bearingLabel(deg: number): Bilingual {
  const names: Record<number, Bilingual> = {
    0: { en: "north", fi: "pohjoinen" },
    45: { en: "northeast", fi: "koillinen" },
    90: { en: "east", fi: "itä" },
    135: { en: "southeast", fi: "kaakko" },
    180: { en: "south", fi: "etelä" },
    225: { en: "southwest", fi: "lounas" },
    270: { en: "west", fi: "länsi" },
    315: { en: "northwest", fi: "luode" },
  };
  return names[deg] ?? { en: `${deg}°`, fi: `${deg}°` };
}

/** Site Conditions only. Provider list is empty so mitigation is not treated as a site result. */
export function siteConditionsFor(
  lat: number,
  sector: string
): {
  points: number;
  max: number;
  band: string;
} {
  const result = scoreDeterministic({
    lat,
    sector,
    autonomy: "manual",
    criticality: "standard",
    providers: [],
  });
  const layer = result.score_composition.layers.find((l) => l.id === "conditions");
  if (!layer) throw new Error("Model v0.4 did not return a conditions layer");
  return { points: layer.points, max: layer.max, band: layer.band };
}

function landFacts(profile: TerrainProfile, lat: number): Fact[] {
  const dir = bearingLabel(profile.maxAboveBearingDeg);
  const mask5 = profile.masks.find((m) => m.elevationAngleDeg === 5);
  const geo = geoElevationDeg(lat, 0);
  return [
    {
      label: { en: "EU-DEM elevation", fi: "EU-DEM-korkeus" },
      value: { en: metres(profile.siteElevationM), fi: metres(profile.siteElevationM) },
      kind: "public-record",
      note: {
        en: `OpenTopoData eudem25m sample at the reference coordinate, ${ELEVATION_SAMPLED}. Hybrid surface model, about 25 m grid. Rounded to the nearest metre. Not transformed to N2000.`,
        fi: `OpenTopoData eudem25m -näyte viitekoordinaatissa, ${ELEVATION_SAMPLED}. Hybridi-pintamalli, noin 25 m ruutu. Pyöristetty lähimpään metriin. Ei muunnettu N2000-korkeuteen.`,
      },
    },
    {
      label: { en: "Highest sample above the site", fi: "Korkein näyte kohteen yläpuolella" },
      value: {
        en: `${Math.round(profile.maxAboveSiteM)} m · ${dir.en} · ${(profile.maxAboveDistanceM / 1000).toFixed(1)} km`,
        fi: `${Math.round(profile.maxAboveSiteM)} m · ${dir.fi} · ${(profile.maxAboveDistanceM / 1000).toFixed(1)} km`,
      },
      kind: "calculated",
      note: {
        en: "Maximum of the stored rays minus the site sample. Rays are 0.5–10 km on eight bearings.",
        fi: "Tallennettujen säteiden maksimi miinus kohteen näyte. Säteet ovat 0,5–10 km kahdeksaan suuntaan.",
      },
    },
    {
      label: { en: "Geometric mask at 5°", fi: "Geometrinen maski 5°" },
      value: {
        en:
          mask5 && mask5.samplesAboveRay === 0
            ? `0 of ${mask5.samplesTested} samples above the ray`
            : `${mask5?.samplesAboveRay ?? "—"} samples above the ray`,
        fi:
          mask5 && mask5.samplesAboveRay === 0
            ? `0 / ${mask5.samplesTested} näytettä säteen yläpuolella`
            : `${mask5?.samplesAboveRay ?? "—"} näytettä säteen yläpuolella`,
      },
      kind: "calculated",
      note: {
        en: "Straight ray, 5 m assumed antenna, Earth bulge with k = 1, no refraction. A 25 m surface model cannot see pit walls, cranes, buildings, or trees. This is not satellite visibility.",
        fi: "Suora säde, oletettu 5 m antenni, Maan kuperuus k = 1, ei refraktiota. 25 m pintamalli ei näe louhosseiniä, nostureita, rakennuksia eikä puita. Tämä ei ole satelliittinäkyvyys.",
      },
    },
    {
      label: {
        en: "GEO elevation on the site meridian",
        fi: "GEO-elevaatio kohteen meridiaanilla",
      },
      value: {
        en: geo == null ? "Below horizon" : `${geo.toFixed(1)}°`,
        fi: geo == null ? "Horisontin alapuolella" : `${geo.toFixed(1)}°`,
      },
      kind: "calculated",
      note: {
        en: "Spherical geometry for a geostationary satellite at the site longitude. Best-longitude case, not a service, and not a look angle to a named satellite.",
        fi: "Pallogeometria geostationaariselle satelliitille kohteen pituusasteella. Paras pituusaste, ei palvelu eikä katselukulma nimettyyn satelliittiin.",
      },
    },
  ];
}

function advisorHref(lat: number, lng: number, sector: string, crs?: "ED50"): string {
  const params = new URLSearchParams({
    lat: lat.toFixed(6),
    lng: lng.toFixed(6),
    sector,
    autonomy: "manual",
    criticality: "standard",
    providers: "none",
  });
  if (crs) params.set("crs", crs);
  return `/?${params.toString()}#advisor`;
}

const sharedLimitations: Bilingual[] = [
  {
    en: "No operator network, antenna survey, or radio measurement is included. GRYPS has no access to private operational data.",
    fi: "Mukana ei ole operaattorin verkkoa, antennimittausta eikä radiomittausta. GRYPS:llä ei ole pääsyä yksityiseen operatiiviseen dataan.",
  },
  {
    en: "Model v0.4 is not scientifically validated. Site Conditions are the engine’s latitude band only. They are not a resilience ranking.",
    fi: "Mallia v0.4 ei ole tieteellisesti validoitu. Paikan olosuhteet ovat vain moottorin leveysastekaista. Ne eivät ole resilienssijärjestys.",
  },
  {
    en: "National Land Survey of Finland Elevation model 2 m is the appropriate bare-earth DTM, but the WCS requires an API key. It is not integrated. EU-DEM is a coarse hybrid surface model, not that DTM.",
    fi: "Maanmittauslaitoksen korkeusmalli 2 m on sopiva maanpinnan DTM, mutta WCS vaatii API-avaimen. Sitä ei ole kytketty. EU-DEM on karkea hybridi-pintamalli, ei tuo DTM.",
  },
];

function buildLapland(): ReferenceScenario {
  const profile = buildTerrainProfile(KITTILA_SITE_ELEVATION_M, KITTILA_RAYS);
  const conditions = siteConditionsFor(KITTILA.lat, "mining");
  const distanceM = haversineM(KITTILA, KITTILA_CHURCH);
  return {
    slug: "lapland-mining",
    title: { en: "Lapland mining operation", fi: "Lapin kaivostoiminta" },
    place: {
      en: "Suurikuusikko / Kittilä mine, Finland",
      fi: "Suurikuusikko / Kittilän kaivos, Suomi",
    },
    purpose: {
      en: "A reproducible geographic reference for a remote mining environment in Finnish Lapland, with public terrain samples kept separate from the Signature.",
      fi: "Toistettava maantieteellinen viite etäiselle kaivosympäristölle Suomen Lapissa. Julkiset maastonäytteet pidetään erillään Signaturesta.",
    },
    context: {
      en: "The reference point is the published location of the Kittilä (Suurikuusikko) gold mine. It stands in for a class of high-latitude mining sites. It is not a survey of the operator’s network, pit, or fleet.",
      fi: "Viitepiste on Kittilän (Suurikuusikko) kultakaivoksen julkaistu sijainti. Se edustaa korkeiden leveysasteiden kaivoskohteiden luokkaa. Se ei ole mittaus operaattorin verkosta, louhoksesta tai kalustosta.",
    },
    coordinatesLabel: "67.913889°N, 25.400000°E",
    crs: "WGS84 (EPSG:4326), Wikidata precision about 0.000278°",
    facts: [
      {
        label: {
          en: "Great-circle distance to Kittilä church",
          fi: "Ympyräetäisyys Kittilän kirkolle",
        },
        value: { en: kmSameDatum(distanceM), fi: kmSameDatum(distanceM) },
        kind: "calculated",
        note: {
          en: "Sphere, R = 6371 km, from the Wikidata mine coordinate to the Wikivoyage church coordinate (67.666°N, 24.887°E). Displayed to 0.1 km. Not a surveyed distance and not a road distance.",
          fi: "Pallo, R = 6371 km, Wikidatan kaivoskoordinaatista Wikivoyagen kirkkokoordinaattiin (67.666°N, 24.887°E). Näytetty 0,1 km tarkkuudella. Ei mitattu etäisyys eikä tiekilometrejä.",
        },
      },
      ...landFacts(profile, KITTILA.lat),
      {
        label: { en: "Site Conditions", fi: "Paikan olosuhteet" },
        value: {
          en: `${conditions.points}/${conditions.max} · ${bandWord(conditions.band).en}`,
          fi: `${conditions.points}/${conditions.max} · ${bandWord(conditions.band).fi}`,
        },
        kind: "modelled",
        note: {
          en: "Unchanged Model v0.4 latitude band for this coordinate (≤70°N → 12). The band is the engine’s label for points earned. The forestry elevation demerit does not apply. Empty provider list. Not a full Signature.",
          fi: "Muuttamaton mallin v0.4 leveysastekaista tälle koordinaatille (≤70°N → 12). Kaistan nimi on moottorin nimi ansaituille pisteille. Metsätalouden korkeusvähennys ei koske. Tyhjä toimittajalista. Ei täysi Signature.",
        },
      },
    ],
    profile,
    conditionsPoints: conditions.points,
    conditionsMax: conditions.max,
    conditionsBand: conditions.band,
    architecture: [
      {
        en: "Primary path: unknown. A mine of this kind may use terrestrial links along the access road, a private radio network, satellite broadband, or a mix. None of those is established here.",
        fi: "Ensisijainen polku: ei tiedossa. Tämän kaltainen kaivos voi käyttää tieyhteyden maanpäällisiä linkkejä, yksityistä radioverkkoa, satelliittilaajakaistaa tai yhdistelmää. Mitään niistä ei ole tässä vahvistettu.",
      },
      {
        en: "Alternative pattern, illustrative only: a broadband LEO path plus an independent polar narrowband path. That is a research pattern already used in GRYPS mission notes. It is not this mine’s design, and no availability, latency, or failover time is assigned.",
        fi: "Vaihtoehtoinen kuvio, vain havainnollistus: LEO-laajakaista plus riippumaton polaarinen kapeakaista. Se on tutkimuskuva, joka on jo GRYPS:n tehtävämuistiinpanoissa. Se ei ole tämän kaivoksen suunnitelma, eikä saatavuutta, viivettä tai failover-aikaa anneta.",
      },
    ],
    uncertainties: [
      {
        en: "Pit benches, waste dumps, buildings, and cranes are absent from the 25 m surface model.",
        fi: "Louhospengermät, läjitykset, rakennukset ja nosturit puuttuvat 25 m pintamallista.",
      },
      {
        en: "Sky view from a haul truck is not the sky view from the published mine coordinate.",
        fi: "Kiviauton taivasnäkymä ei ole julkaistun kaivoskoordinaatin taivasnäkymä.",
      },
      {
        en: "Provider coverage claims, even regional ones, are not evidence of service at this coordinate.",
        fi: "Toimittajan kattavuusväitteet, edes alueelliset, eivät ole näyttöä palvelusta tässä koordinaatissa.",
      },
    ],
    limitations: sharedLimitations,
    reproducibility: {
      en: `Recompute with lib/terrain-geometry.ts and the EU-DEM rays stored in lib/nordic-reference/elevation-samples.ts (accessed ${ELEVATION_SAMPLED}). npm run test:terrain checks the geometry and the conditions layer.`,
      fi: `Laske uudelleen tiedostoilla lib/terrain-geometry.ts ja lib/nordic-reference/elevation-samples.ts (noudettu ${ELEVATION_SAMPLED}). npm run test:terrain tarkistaa geometrian ja olosuhdekerroksen.`,
    },
    sources: [
      {
        name: "Kittilä mine coordinate",
        publisher: "Wikidata Q6418450",
        url: "https://www.wikidata.org/wiki/Q6418450",
        usedFor: {
          en: "Geographic reference, WGS84",
          fi: "Maantieteellinen viite, WGS84",
        },
      },
      {
        name: "Kittilä church coordinate",
        publisher: "Wikivoyage",
        url: "https://en.wikivoyage.org/wiki/Kittil%C3%A4",
        usedFor: {
          en: "Municipal-centre proxy for great-circle distance. CC BY-SA.",
          fi: "Kuntakeskuksen sijaispiste ympyräetäisyydelle. CC BY-SA.",
        },
      },
      {
        name: "EU-DEM via OpenTopoData eudem25m",
        publisher: "Copernicus / EEA, served by OpenTopoData",
        url: "https://www.opentopodata.org/datasets/eudem/",
        usedFor: {
          en: "EU-DEM v1.1 via OpenTopoData. Produced with funding by the European Union. Rounded stored samples, not the unmodified raster. Not in the Signature.",
          fi: "EU-DEM v1.1 OpenTopoDatan kautta. Tuotettu Euroopan unionin rahoituksella. Tallennetut näytteet on pyöristetty, eivät alkuperäinen ruudukko. Ei Signatureen.",
        },
      },
    ],
    advisorHref: advisorHref(KITTILA.lat, KITTILA.lng, "mining"),
    updated: REFERENCE_UPDATED,
  };
}

function buildOffshore(): ReferenceScenario {
  const conditions = siteConditionsFor(TROLL_A_ED50.lat, "maritime");
  const distanceM = haversineM(TROLL_A_ED50, MONGSTAD);
  const geo = geoElevationDeg(TROLL_A_ED50.lat, 0);
  return {
    slug: "north-sea-offshore",
    title: { en: "North Sea offshore operation", fi: "Pohjanmeren offshore-toiminta" },
    place: {
      en: "Troll A, northern North Sea, Norway",
      fi: "Troll A, Pohjanmeren pohjoisosa, Norja",
    },
    purpose: {
      en: "A reproducible offshore reference using a published facility position, with open-water elevation left unknown rather than filled in.",
      fi: "Toistettava offshore-viite julkaistusta laitossijainnista. Avomeren korkeus jätetään tuntemattomaksi eikä sitä täytetä.",
    },
    context: {
      en: "Troll A is a fixed platform on the Troll field, published by the Norwegian Offshore Directorate as in service in the North Sea. Water depth and supply base are public field facts. They are not a model of the platform’s telecom network.",
      fi: "Troll A on kiinteä tuotantoalusta Trollin kentällä. Norjan offshore-direktorio julkaisee sen käytössä olevana Pohjanmerellä. Vesisyvyys ja huoltotukikohta ovat julkisia kenttätietoja. Ne eivät ole malli alustan tietoliikenneverkosta.",
    },
    coordinatesLabel: "60°38′44.30″N, 3°43′35.38″E",
    crs: "ED50, as published (not converted to WGS84)",
    facts: [
      {
        label: { en: "Water depth", fi: "Vesisyvyys" },
        value: { en: "302 m", fi: "302 m" },
        kind: "public-record",
        note: {
          en: "Norwegian Offshore Directorate factpage for facility Troll A. Depth below mean sea level at the facility. Not an antenna height.",
          fi: "Norjan offshore-direktorion Troll A -laitossivu. Syvyys keskivedestä laitoksella. Ei antennikorkeus.",
        },
      },
      {
        label: { en: "EU-DEM elevation", fi: "EU-DEM-korkeus" },
        value: { en: "Unavailable", fi: "Ei saatavilla" },
        kind: "unknown",
        note: {
          en: `OpenTopoData eudem25m returned null on ${ELEVATION_SAMPLED} for the published degree values. That is the expected open-water gap. No land elevation was substituted. The query was not datum-shifted from ED50 to WGS84.`,
          fi: `OpenTopoData eudem25m palautti null-arvon ${ELEVATION_SAMPLED} julkaistuille asteluvuille. Se on odotettu avomeren aukko. Maakorkeutta ei sijaiskorvattu. Kyselyä ei muunnettu ED50:stä WGS84:ään.`,
        },
      },
      {
        label: { en: "Great-circle distance to Mongstad", fi: "Ympyräetäisyys Mongstadiin" },
        value: { en: kmMixedDatum(distanceM), fi: kmMixedDatum(distanceM) },
        kind: "calculated",
        note: {
          en: "Spherical distance between the ED50 facility degrees and the WGS84 Mongstad coordinate (Wikidata Q1774322). Reported to the nearest kilometre because the datums are mixed. Supply-base distance, not telecom path length. NOD names Mongstad as the main supply base.",
          fi: "Pallogeometrian etäisyys ED50-laitosasteiden ja WGS84-Mongstad-koordinaatin (Wikidata Q1774322) välillä. Ilmoitettu lähimpään kilometriin, koska datumeja on sekoitettu. Huoltotukikohdan etäisyys, ei tietoliikennepolun pituus. Direktorio nimeää Mongstadin pääasialliseksi huoltotukikohdaksi.",
        },
      },
      {
        label: {
          en: "GEO elevation on the site meridian",
          fi: "GEO-elevaatio kohteen meridiaanilla",
        },
        value: {
          en: geo == null ? "Below horizon" : `${geo.toFixed(1)}°`,
          fi: geo == null ? "Horisontin alapuolella" : `${geo.toFixed(1)}°`,
        },
        kind: "calculated",
        note: {
          en: "Same spherical GEO geometry as the land scenarios, using the published latitude. Not a measured link, and not corrected for the ED50/WGS84 shift.",
          fi: "Sama pallomainen GEO-geometria kuin maaskenaarioissa, julkaistulla leveysasteella. Ei mitattu yhteys eikä ED50/WGS84-korjaus.",
        },
      },
      {
        label: { en: "Site Conditions", fi: "Paikan olosuhteet" },
        value: {
          en: `${conditions.points}/${conditions.max} · ${bandWord(conditions.band).en}`,
          fi: `${conditions.points}/${conditions.max} · ${bandWord(conditions.band).fi}`,
        },
        kind: "modelled",
        note: {
          en: "Unchanged Model v0.4 latitude band (≤65°N → 16). The band is the engine’s label for points earned. Not a ranking against the Lapland scenarios. Full Signature withheld.",
          fi: "Muuttamaton mallin v0.4 leveysastekaista (≤65°N → 16). Kaistan nimi on moottorin nimi ansaituille pisteille. Ei järjestys Lapin skenaarioita vastaan. Täysi Signature jätetty julkaisematta.",
        },
      },
    ],
    profile: null,
    conditionsPoints: conditions.points,
    conditionsMax: conditions.max,
    conditionsBand: conditions.band,
    architecture: [
      {
        en: "Primary path: unknown. Gas export to Kollsnes is a hydrocarbon pipeline fact from the Directorate, not evidence of a fibre telecom route.",
        fi: "Ensisijainen polku: ei tiedossa. Kaasun vienti Kollsnesiin on hiilivetyputken tieto direktoriolta, ei näyttö kuituyhteydestä.",
      },
      {
        en: "Alternative pattern, illustrative only: offshore sites of this class are often discussed with a terrestrial or subsea backhaul plus a satellite path of a different orbital class. No path is confirmed, and no failover performance is stated.",
        fi: "Vaihtoehtoinen kuvio, vain havainnollistus: tämän luokan offshore-kohteita käsitellään usein maanpäällisellä tai merenalaisella backhaulilla plus eri rataluokan satelliittipolulla. Yhtään polkua ei ole vahvistettu, eikä failover-suorituskykyä ilmoiteta.",
      },
    ],
    uncertainties: [
      {
        en: "Sea state, deck masking, and antenna height are unknown. A null elevation model does not describe them.",
        fi: "Aallokko, kansimaskaus ja antennikorkeus ovat tuntemattomia. Tyhjä korkeusmalli ei kuvaa niitä.",
      },
      {
        en: "Distance to shore along a radio path was not calculated. Mongstad is a supply base, not the radio horizon.",
        fi: "Etäisyyttä rantaan radiopolkua pitkin ei laskettu. Mongstad on huoltotukikohta, ei radiohorisontti.",
      },
    ],
    limitations: [
      ...sharedLimitations,
      {
        en: "Kartverket elevation data were not queried. A land DTM does not describe this open-water coordinate, and EU-DEM already returned null.",
        fi: "Kartverketin korkeusaineistoa ei kysytty. Maan DTM ei kuvaa tätä avomerikoordinaattia, ja EU-DEM palautti jo null-arvon.",
      },
    ],
    reproducibility: {
      en: "Facility degrees and water depth are copied from the Directorate factpage cited below. Distance and GEO elevation use lib/terrain-geometry.ts. There is no terrain-ray table for this scenario.",
      fi: "Laitoksen asteet ja vesisyvyys on kopioitu alla mainitulta direktorion sivulta. Etäisyys ja GEO-elevaatio käyttävät tiedostoa lib/terrain-geometry.ts. Tässä skenaariossa ei ole maastosäetaulua.",
    },
    sources: [
      {
        name: "Facility Troll A",
        publisher: "Norwegian Offshore Directorate Factpages",
        url: "https://factpages.sodir.no/en/facility/PageView/Fixed/All/278329",
        usedFor: {
          en: "ED50 position, 302 m water depth, North Sea, supply-base name. Licence of this factpage remains unverified.",
          fi: "ED50-sijainti, 302 m vesisyvyys, Pohjanmeri, huoltotukikohdan nimi. Tämän faktasivun lisenssiä ei ole vahvistettu.",
        },
      },
      {
        name: "Mongstad coordinate",
        publisher: "Wikidata Q1774322",
        url: "https://www.wikidata.org/wiki/Q1774322",
        usedFor: {
          en: "WGS84 endpoint for the supply-base distance",
          fi: "WGS84-päätepiste huoltotukikohdan etäisyydelle",
        },
      },
      {
        name: "EU-DEM via OpenTopoData",
        publisher: "Copernicus / EEA, served by OpenTopoData",
        url: "https://www.opentopodata.org/datasets/eudem/",
        usedFor: {
          en: "EU-DEM v1.1 via OpenTopoData. Produced with funding by the European Union. Confirmed null sample over open water. Not replaced.",
          fi: "EU-DEM v1.1 OpenTopoDatan kautta. Tuotettu Euroopan unionin rahoituksella. Vahvistettu null-näyte avomerellä. Ei korvattu.",
        },
      },
    ],
    advisorHref: advisorHref(TROLL_A_ED50.lat, TROLL_A_ED50.lng, "maritime", "ED50"),
    updated: REFERENCE_UPDATED,
  };
}

function buildGrid(): ReferenceScenario {
  const profile = buildTerrainProfile(IVALO_SITE_ELEVATION_M, IVALO_RAYS);
  const conditions = siteConditionsFor(IVALO.lat, "energy");
  return {
    slug: "nordic-grid-substation",
    title: { en: "Nordic electricity substation", fi: "Pohjoismainen sähköasema" },
    place: { en: "Ivalo substation, Inari, Finland", fi: "Ivalon sähköasema, Inari, Suomi" },
    purpose: {
      en: "A reproducible reference for a northern electricity site, limited to public geography and terrain. It is not an assessment of grid vulnerability or of protection systems.",
      fi: "Toistettava viite pohjoiselle sähkökohteelle, rajattuna julkiseen maantieteeseen ja maastoon. Se ei ole arvio kantaverkon haavoittuvuudesta eikä suojausjärjestelmistä.",
    },
    context: {
      en: "OpenStreetMap maps a Fingrid substation named Ivalo sähköasema at 220 kV and 110 kV. A 2025 Fingrid notice describes renewal of the Ivalo 220/110 kV substation that serves Lapland. The coordinate is the mapped polygon centroid. Continuity of electricity operations depends on utility communications that are not public here.",
      fi: "OpenStreetMap kartoittaa Fingridin sähköaseman nimellä Ivalo sähköasema jännitteillä 220 kV ja 110 kV. Fingridin vuoden 2025 tiedote kuvaa Lapin aluetta palvelevan Ivalon 220/110 kV sähköaseman uudistamista. Koordinaatti on kartoitetun alueen keskiö. Sähkön toimitusvarmuus riippuu verkkoyhtiön tietoliikenteestä, joka ei ole tässä julkista.",
    },
    coordinatesLabel: "68.655436°N, 27.583055°E",
    crs: "WGS84 (EPSG:4326), centroid of OpenStreetMap way 379937972",
    facts: [
      {
        label: { en: "Mapped voltages", fi: "Karttaan merkityt jännitteet" },
        value: { en: "220 kV and 110 kV", fi: "220 kV ja 110 kV" },
        kind: "public-record",
        note: {
          en: "OpenStreetMap tags on way 379937972 (operator=Fingrid). A community map, not a single-line diagram.",
          fi: "OpenStreetMap-tagit tiellä 379937972 (operator=Fingrid). Yhteisökartta, ei pääkaavio.",
        },
      },
      ...landFacts(profile, IVALO.lat),
      {
        label: { en: "Site Conditions", fi: "Paikan olosuhteet" },
        value: {
          en: `${conditions.points}/${conditions.max} · ${bandWord(conditions.band).en}`,
          fi: `${conditions.points}/${conditions.max} · ${bandWord(conditions.band).fi}`,
        },
        kind: "modelled",
        note: {
          en: "Unchanged Model v0.4 latitude band (≤70°N → 12) with sector energy. The band is the engine’s label for points earned. Not a statement about protection telecontrol. Full Signature withheld.",
          fi: "Muuttamaton mallin v0.4 leveysastekaista (≤70°N → 12), toimiala energia. Kaistan nimi on moottorin nimi ansaituille pisteille. Ei väite suojauksen kaukokäytöstä. Täysi Signature jätetty julkaisematta.",
        },
      },
    ],
    profile,
    conditionsPoints: conditions.points,
    conditionsMax: conditions.max,
    conditionsBand: conditions.band,
    architecture: [
      {
        en: "Primary path: unknown. A transmission substation normally has terrestrial utility communications. That design is not in this record.",
        fi: "Ensisijainen polku: ei tiedossa. Kantaverkon sähköasemalla on tavallisesti maanpäällinen käyttöyhteys. Sitä suunnitelmaa ei ole tässä aineistossa.",
      },
      {
        en: "Alternative pattern, illustrative only: an independent satellite path is sometimes discussed as a backup when the terrestrial route is lost. No such path is documented here, and none is scored.",
        fi: "Vaihtoehtoinen kuvio, vain havainnollistus: riippumatonta satelliittipolkua käsitellään joskus varana, kun maanpäällinen reitti katkeaa. Sellaista polkua ei ole tässä dokumentoitu eikä pisteytetty.",
      },
    ],
    uncertainties: [
      {
        en: "The site is in the Ivalo settlement, not an empty wilderness block. Road distance and operational remoteness have not been measured in this assessment.",
        fi: "Kohde on Ivalon taajamassa, ei tyhjässä erämaassa. Tietä ja toiminnallista etäisyyttä ei ole tässä arvioinnissa mitattu.",
      },
      {
        en: "Within 2 km the EU-DEM samples stay near the site elevation. Rises of about 160 m appear near 10 km. Under the 5° mask those rises stay below the ray. Yard structures are still unresolved.",
        fi: "Kahden kilometrin sisällä EU-DEM-näytteet pysyvät lähellä kohteen korkeutta. Noin 160 m nousuja näkyy noin 10 km päässä. 5° maskissa ne jäävät säteen alle. Piha-alueen rakenteet jäävät silti erottumatta.",
      },
      {
        en: "NIS2 and the CER Directive are regulatory context for electricity operators. This page is not a compliance assessment.",
        fi: "NIS2 ja CER-direktiivi ovat sääntelykontekstia sähkötoimijoille. Tämä sivu ei ole vaatimustenmukaisuusarvio.",
      },
    ],
    limitations: sharedLimitations,
    reproducibility: {
      en: `Centroid and voltages from OpenStreetMap way 379937972. Terrain rays from the EU-DEM sample file accessed ${ELEVATION_SAMPLED}. © OpenStreetMap contributors, ODbL.`,
      fi: `Keskiö ja jännitteet OpenStreetMapin tiestä 379937972. Maastosäteet EU-DEM-näytteistä, noudettu ${ELEVATION_SAMPLED}. © OpenStreetMapin tekijät, ODbL.`,
    },
    sources: [
      {
        name: "Ivalo sähköasema",
        publisher: "OpenStreetMap contributors",
        url: "https://www.openstreetmap.org/way/379937972",
        usedFor: {
          en: "Centroid and voltage tags. ODbL.",
          fi: "Keskiö ja jännitetagit. ODbL.",
        },
      },
      {
        name: "Ivalo substation renewal notice",
        publisher: "Caverion, quoting Fingrid, 27 Nov 2025",
        url: "https://www.caverion.com/newsroom/releases/2025/caverion-and-fingrid-signed-a-eur-15-million-agreement-for-the-renewal-of-the-ivalo-substation-in-finland/",
        usedFor: {
          en: "Context that a 220/110 kV Ivalo substation exists and serves Lapland. The coordinate comes from OpenStreetMap, not from this notice. Fingrid Open Data API needs a key and was not called.",
          fi: "Konteksti: 220/110 kV Ivalon sähköasema on olemassa ja palvelee Lappia. Koordinaatti tulee OpenStreetMapista, ei tästä tiedotteesta. Fingridin avoimen datan API vaatii avaimen eikä sitä kutsuttu.",
        },
      },
      {
        name: "EU-DEM via OpenTopoData eudem25m",
        publisher: "Copernicus / EEA, served by OpenTopoData",
        url: "https://www.opentopodata.org/datasets/eudem/",
        usedFor: {
          en: "EU-DEM v1.1 via OpenTopoData. Produced with funding by the European Union. Rounded stored samples, not the unmodified raster. Not in the Signature.",
          fi: "EU-DEM v1.1 OpenTopoDatan kautta. Tuotettu Euroopan unionin rahoituksella. Tallennetut näytteet on pyöristetty, eivät alkuperäinen ruudukko. Ei Signatureen.",
        },
      },
    ],
    advisorHref: advisorHref(IVALO.lat, IVALO.lng, "energy"),
    updated: REFERENCE_UPDATED,
  };
}

const SCENARIOS: ReferenceScenario[] = [buildLapland(), buildOffshore(), buildGrid()];

export function getReferenceScenarios(): ReferenceScenario[] {
  return SCENARIOS;
}

export function getReferenceScenario(slug: string): ReferenceScenario | undefined {
  return SCENARIOS.find((s) => s.slug === slug);
}

export function referenceHref(slug: ReferenceSlug): string {
  return `/research/reference/${slug}`;
}

export const REFERENCE_INDEX_HREF = "/research/reference";
