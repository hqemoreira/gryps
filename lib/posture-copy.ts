/** Display copy for site posture cells, notes, and survey gaps. Does not change scores. */

type Lang = "en" | "fi";

const LEVEL_FI: Record<string, string> = {
  provider: "tarjoaja",
  constellation: "konstellaatio",
  orbit: "rata",
  ground: "maa-asema",
  backhaul: "runkoyhteys",
  power: "sähkö",
  terminal: "päätelaite",
  operations: "toiminta",
};

const STATUS_FI: Record<string, string> = {
  unknown: "tuntematon",
  "evidenced-shared": "näytetty yhteiseksi",
  "evidenced-independent": "näytetty erilliseksi",
  "catalog-distinct": "hakemistossa erillinen",
};

const NOTE_FI: Record<string, string> = {
  "Not stated. Absence of a drawing is not evidence of separation.":
    "Ei ilmoitettu. Piirustuksen puuttuminen ei ole näyttö erillisyydestä.",
  "Catalog ids differ. Gateways, ephemeris, and terminal families are not documented here.":
    "Hakemistotunnisteet eroavat. Yhdyskäytäviä, efemeridejä ja päätelaiteryhmiä ei ole dokumentoitu tässä.",
  "Gateway or teleport independence is not in the catalog and was not stated.":
    "Yhdyskäytävän tai teleportin riippumattomuutta ei ole hakemistossa eikä sitä ole ilmoitettu.",
  "Operator stated the paths share backhaul or on-site egress.":
    "Operaattori ilmoitti polkujen jakavan runkoyhteyden tai kohteen uloskäynnin.",
  "Operator stated separate backhaul or egress. Not verified on site.":
    "Operaattori ilmoitti erillisen runkoyhteyden tai uloskäynnin. Ei varmennettu kohteessa.",
  "Operator stated the paths share power.": "Operaattori ilmoitti polkujen jakavan sähkön.",
  "Operator stated separate power. Not verified on site.":
    "Operaattori ilmoitti erillisen sähkön. Ei varmennettu kohteessa.",
  "Operator stated shared terminal equipment, mast, or cabling.":
    "Operaattori ilmoitti jaetun päätelaitteen, maston tai kaapeloinnin.",
  "Operator stated separate terminals. Not verified on site.":
    "Operaattori ilmoitti erilliset päätelaitteet. Ei varmennettu kohteessa.",
  "Restore crew, spares, access, and vendor support were not documented.":
    "Palautushenkilöstöä, varaosia, pääsyä ja toimittajatukea ei ole dokumentoitu.",
  "Spherical GEO elevation on the site meridian (satellite longitude = site longitude). Calculation, not a named-satellite look angle, link budget, or coverage proof.":
    "Pallomainen GEO-korkeus kohteen meridiaanilla (satelliitin pituusaste = kohteen pituusaste). Laskelma, ei nimetyn satelliitin katselukulma, linkkibudjetti eikä peittotodiste.",
  "Spherical GEO elevation on the site meridian. Longitude was omitted from the score input. Calculation, not coverage.":
    "Pallomainen GEO-korkeus kohteen meridiaanilla. Pituusaste puuttui pisteen syötteestä. Laskelma, ei peitto.",
  "Planetary Kp is a global geomagnetic index, not a site RF measurement. Not a Model v0.4 input.":
    "Planetaarinen Kp on globaali geomagneettinen indeksi, ei kohteen RF-mittaus. Ei mallin v0.4 syöte.",
  "Icing observations were not retrieved. Named public icing series were not available from the weather sources used here.":
    "Jäätämishavaintoja ei haettu. Käytetyistä lähteistä ei ollut nimettyä julkista jäätämissarjaa.",
};

const GAP_FI: Record<string, string> = {
  "No catalog path is documented.": "Hakemistopolkua ei ole dokumentoitu.",
  "Only one catalog path is documented. A backup path is not evidenced.":
    "Vain yksi hakemistopolku on dokumentoitu. Varapolkua ei ole näytetty.",
  "Duty that must continue during an outage is not stated.":
    "Velvoitetta, jonka on jatkuttava katkon aikana, ei ole ilmoitettu.",
  "Acceptable degraded state is not stated.": "Hyväksyttävää heikennettyä tilaa ei ole ilmoitettu.",
  "Operator stated the backup path has not been tested.":
    "Operaattori ilmoitti, ettei varapolkua ole testattu.",
  "Whether the backup path has been tested is unknown.":
    "On tuntematonta, onko varapolku testattu.",
  "No on-site RF / sky-view survey is attached.":
    "Paikan päällä tehtyä RF- / taivasnäkymäkatselmusta ei ole liitetty.",
  "Weather, icing, and space-weather series were not retrieved for this run.":
    "Sää-, jäätämis- ja avaruussääsarjoja ei haettu tällä ajolla.",
  "Named weather observations or forecast were not retrieved for this pin. Missing series stay missing.":
    "Nimettyjä säähavaintoja tai ennustetta ei haettu tälle pisteelle. Puuttuva sarja jää puuttumaan.",
  "Site coordinates were missing, so named weather series were not requested.":
    "Kohteen koordinaatit puuttuivat, joten nimettyjä sääsarjoja ei pyydetty.",
  "NOAA SWPC planetary K-index was not retrieved for this run.":
    "NOAA SWPC -planetaarista K-indeksiä ei haettu tällä ajolla.",
  "Icing observations were not retrieved. Named public icing series were not available from the weather sources used here.":
    "Jäätämishavaintoja ei haettu. Käytetyistä lähteistä ei ollut nimettyä julkista jäätämissarjaa.",
};

const TRI_FI: Record<string, string> = {
  yes: "kyllä",
  no: "ei",
  unknown: "tuntematon",
};

export function localizePostureLevel(level: string, lang: Lang): string {
  if (lang !== "fi") return level;
  return LEVEL_FI[level] ?? level;
}

export function localizePostureStatus(status: string, lang: Lang): string {
  if (lang !== "fi") return status;
  return STATUS_FI[status] ?? status;
}

export function localizePostureTri(value: string, lang: Lang): string {
  if (lang !== "fi") return value;
  return TRI_FI[value] ?? value;
}

export function localizePostureGap(gap: string, lang: Lang): string {
  if (lang !== "fi") return gap;
  if (GAP_FI[gap]) return GAP_FI[gap];
  const unknownCells = gap.match(
    /^(\d+) path-independence cell\(s\) remain unknown\. A site drawing or survey would be needed to close them\.$/
  );
  if (unknownCells) {
    return `${unknownCells[1]} polkuriippumattomuussolua on yhä tuntemattomia. Niiden sulkemiseen tarvittaisiin kohdepiirustus tai katselmus.`;
  }
  return gap;
}

function localizeOrbitClass(token: string): string {
  return token.replace(/broadband/g, "laajakaista").replace(/narrowband/g, "kapeakaista");
}

export function localizePostureNote(note: string, lang: Lang): string {
  if (lang !== "fi") return note;
  if (NOTE_FI[note]) return NOTE_FI[note];
  const catalog = note.match(
    /^(.+) and (.+) are distinct catalog ids\. That is not proof they are separate legal providers or that one is not a reseller of the other\.$/
  );
  if (catalog) {
    return `${catalog[1]} ja ${catalog[2]} ovat erillisiä hakemistotunnisteita. Se ei todista, että ne ovat erillisiä oikeushenkilöitä tai ettei toinen ole toisen jälleenmyyjä.`;
  }
  const orbit = note.match(
    /^(.+) versus (.+)\. Orbit mix is a catalog label, not a site measurement\.$/
  );
  if (orbit) {
    return `${localizeOrbitClass(orbit[1])} vastaan ${localizeOrbitClass(orbit[2])}. Ratayhdistelmä on hakemistonimike, ei kohdemittaus.`;
  }
  const sharedOrbit = note.match(/^Both catalog rows are (.+)\.$/);
  if (sharedOrbit) {
    return `Molemmat hakemistorivit ovat ${localizeOrbitClass(sharedOrbit[1])}.`;
  }
  const fmi = note.match(
    /^Nearest FMI weather station in the search box, (.+) km from the pin\. Adjacent fact only — not a Model v0\.4 score input and not a site RF measurement\.$/
  );
  if (fmi) {
    return `Lähin FMI-sääasema hakulaatikossa, ${fmi[1]} km pisteestä. Vain viereinen tosiasia — ei mallin v0.4 syöte eikä kohteen RF-mittaus.`;
  }
  const smhi = note.match(
    /^Nearest SMHI station (.+), (.+) km from the pin\. Adjacent fact only — not a Model v0\.4 score input and not a site RF measurement\.$/
  );
  if (smhi) {
    return `Lähin SMHI-asema ${smhi[1]}, ${smhi[2]} km pisteestä. Vain viereinen tosiasia — ei mallin v0.4 syöte eikä kohteen RF-mittaus.`;
  }
  const vedur = note.match(
    /^Nearest Icelandic Met Office station (.+), (.+) km from the pin\. Adjacent fact only — not a Model v0\.4 score input and not a site RF measurement\.$/
  );
  if (vedur) {
    return `Lähin Islannin ilmatieteen laitoksen asema ${vedur[1]}, ${vedur[2]} km pisteestä. Vain viereinen tosiasia — ei mallin v0.4 syöte eikä kohteen RF-mittaus.`;
  }
  if (
    note ===
    "MET Norway Locationforecast point forecast for the pin. Forecast, not a station observation. Adjacent fact only — not a Model v0.4 score input and not a site RF measurement."
  ) {
    return "MET Norway Locationforecast -piste-ennuste tälle pisteelle. Ennuste, ei asemahavainto. Vain viereinen tosiasia — ei mallin v0.4 syöte eikä kohteen RF-mittaus.";
  }
  return localizePostureGap(note, lang);
}
