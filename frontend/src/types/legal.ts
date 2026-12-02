export type ContactKind = "privacy" | "support";

export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: readonly string[] }
  | { type: "note"; text: string }
  | { type: "contact"; kind: ContactKind };

export interface LegalSection {
  id: string;
  title: string;
  blocks: readonly LegalBlock[];
}

export interface LegalDocument {
  title: string;
  description: string;
  intro: string;
  effectiveDate: string;
  lastUpdated: string;
  highlights: readonly string[];
  sections: readonly LegalSection[];
}
