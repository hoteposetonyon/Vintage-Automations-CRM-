import { describe, expect, it } from "vitest";

import {
  VINTAGE_CONNECTOR_CATALOG,
  VINTAGE_CONNECTOR_COUNT,
  VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT,
} from "../lib/connector-catalog";

describe("Vintage connector catalog", () => {
  it("preserves the source declaration while exposing every named source row", () => {
    expect(VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT).toBe(348);
    expect(VINTAGE_CONNECTOR_COUNT).toBe(VINTAGE_CONNECTOR_CATALOG.length);
    expect(VINTAGE_CONNECTOR_COUNT).toBeGreaterThan(300);
  });

  it("includes priority communication, calendar, forms, payments, and automation connectors", () => {
    const searchable = VINTAGE_CONNECTOR_CATALOG.map((item) => `${item.name} ${item.category}`.toLowerCase()).join("\n");
    expect(searchable).toContain("gmail");
    expect(searchable).toContain("whatsapp");
    expect(searchable).toContain("google calendar");
    expect(searchable).toContain("typeform");
    expect(searchable).toContain("stripe");
  });
});
