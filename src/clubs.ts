// Short club codes as shown on the card. The API's own codes stay the keys
// everywhere (entities, colours, crests, lookups); only these few, which come
// from old sponsor or club names, are shown differently. The replacements are
// EuroLeague's own TV codes for those clubs.
const SHOWN: Record<string, string> = {
  PAM: "VBC", // Valencia Basket (from Pamesa)
  ULK: "FBT", // Fenerbahce (from Ulker)
  IST: "EFS", // Anadolu Efes (from Istanbul)
  TEL: "MTA", // Maccabi Tel Aviv
  MAD: "RMB", // Real Madrid
};

/** The code to show for a club: its familiar short code, or the API code. */
export function clubCode(code: unknown): string {
  const c = typeof code === "string" ? code : code == null ? "" : String(code);
  return SHOWN[c] ?? c;
}
