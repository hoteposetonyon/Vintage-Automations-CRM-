export const CONTACT_IMPORT_FIELDS = ["name", "email", "company", "role", "phone", "tags", "nextAction", "summary"] as const;
export type ContactImportField = (typeof CONTACT_IMPORT_FIELDS)[number];
export type ContactImportMapping = Record<ContactImportField, string | null>;

export type ParsedContactImportRow = {
  rowNumber: number;
  name: string;
  email: string;
  company: string;
  role: string;
  phone: string | null;
  tags: string[];
  nextAction: string;
  summary: string;
  errors: string[];
};

const HEADER_ALIASES: Record<ContactImportField, string[]> = {
  name: ["name", "full name", "contact name", "first and last name"],
  email: ["email", "email address", "e-mail"],
  company: ["company", "company name", "organization", "account"],
  role: ["role", "title", "job title", "position"],
  phone: ["phone", "phone number", "mobile", "telephone"],
  tags: ["tags", "tag", "labels", "label"],
  nextAction: ["next action", "next step", "action"],
  summary: ["summary", "notes", "note", "description"],
};

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
}

/** RFC-style CSV parsing for quoted fields, escaped quotes, CRLF, and simple mobile-export CSV files. */
export function parseCSVText(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"') {
      if (quoted && next === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(value.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }
  row.push(value.trim());
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  return rows;
}

export function inferContactImportMapping(headers: string[]): ContactImportMapping {
  const mapping = {} as ContactImportMapping;
  for (const field of CONTACT_IMPORT_FIELDS) {
    mapping[field] = headers.find((header) => HEADER_ALIASES[field].includes(normalize(header))) ?? null;
  }
  return mapping;
}

function getCell(headers: string[], row: string[], header: string | null) {
  if (!header) return "";
  const index = headers.indexOf(header);
  return index >= 0 ? (row[index] ?? "").trim() : "";
}

function splitTags(value: string) {
  return value.split(/[;,|]/).map((tag) => tag.trim()).filter(Boolean).slice(0, 12);
}

export function buildContactImportPreview(csvText: string) {
  const rows = parseCSVText(csvText.replace(/^\uFEFF/, ""));
  if (rows.length < 2) throw new Error("Your CSV needs a header row and at least one contact row.");
  const headers = rows[0].map((header) => header.trim());
  const mapping = inferContactImportMapping(headers);
  if (!mapping.name || !mapping.email) throw new Error("Map columns named Name and Email before importing contacts.");
  const parsed: ParsedContactImportRow[] = rows.slice(1, 1001).map((row, index) => {
    const name = getCell(headers, row, mapping.name);
    const email = getCell(headers, row, mapping.email).toLowerCase();
    const company = getCell(headers, row, mapping.company) || "Unspecified company";
    const role = getCell(headers, row, mapping.role) || "Contact";
    const phone = getCell(headers, row, mapping.phone) || null;
    const tags = splitTags(getCell(headers, row, mapping.tags));
    const nextAction = getCell(headers, row, mapping.nextAction) || "Assign a first outreach action";
    const summary = getCell(headers, row, mapping.summary) || "Imported contact awaiting qualification.";
    const errors: string[] = [];
    if (!name) errors.push("Name is required");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("A valid email is required");
    return { rowNumber: index + 2, name, email, company, role, phone, tags, nextAction, summary, errors };
  });
  return {
    headers,
    mapping,
    rows: parsed,
    totalRows: rows.length - 1,
    truncated: rows.length - 1 > 1000,
    validRows: parsed.filter((row) => row.errors.length === 0).length,
    rejectedRows: parsed.filter((row) => row.errors.length > 0).length,
  };
}
