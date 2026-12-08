/**
 * Sitewide R&D / non-commercial disclosure — header chip + footer line.
 * Keep wording aligned across EN/FI; do not reintroduce a full-width warning banner.
 */

export const PROTOTYPE_STATUS_CHIP = {
  en: "R&D PROTOTYPE",
  fi: "T&K-PROTOTYYPPI",
} as const;

/** Formal footer disclosure (authoritative full line). */
export const PROTOTYPE_FOOTER_DISCLOSURE = {
  en: "Personal reskilling project · Non-commercial · Not a product for sale · No accounts / no billing",
  fi: "Henkilökohtainen uudelleenkouluttautumisprojekti · Ei-kaupallinen · Ei myynnissä · Ei tilejä / ei laskutusta",
} as const;
