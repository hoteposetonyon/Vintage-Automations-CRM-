import { describe, expect, it } from "vitest";

import { buildContactImportPreview, parseCSVText } from "../lib/csv-import";

describe("CSV contact import", () => {
  it("parses quoted commas and automatically maps common contact headers", () => {
    const preview = buildContactImportPreview('Full Name,Email Address,Company,Tags\n"Ayo, Ade",ayo@example.com,"Vintage, Ltd","Priority; Import"');
    expect(preview.validRows).toBe(1);
    expect(preview.mapping.name).toBe("Full Name");
    expect(preview.rows[0]).toMatchObject({ name: "Ayo, Ade", email: "ayo@example.com", company: "Vintage, Ltd", tags: ["Priority", "Import"] });
  });

  it("marks rows without usable required values for review", () => {
    const preview = buildContactImportPreview("Name,Email\nNo Email,\n,not-an-email");
    expect(preview.validRows).toBe(0);
    expect(preview.rejectedRows).toBe(2);
    expect(parseCSVText("Name,Email\r\nAda,ada@example.com")).toHaveLength(2);
  });
});
