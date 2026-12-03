import { describe, expect, it, vi } from "vitest";

import { readCsvPickerAsset } from "../lib/csv-asset-reader";

describe("CSV picker asset reader", () => {
  it("uses the browser File text reader without loading the native reader", async () => {
    const nativeReader = vi.fn<(uri: string) => Promise<string>>();
    const text = await readCsvPickerAsset(
      { file: { text: async () => "Name,Email\nAda,ada@example.com" }, uri: "blob:contacts" },
      "web",
      { readNativeText: nativeReader, readWebUriText: async () => "fallback" },
    );

    expect(text).toContain("ada@example.com");
    expect(nativeReader).not.toHaveBeenCalled();
  });

  it("uses the injected native reader only for native selections", async () => {
    const nativeReader = vi.fn(async (uri: string) => `from:${uri}`);
    const text = await readCsvPickerAsset(
      { uri: "file:///cache/contacts.csv" },
      "native",
      { readNativeText: nativeReader, readWebUriText: async () => "unexpected" },
    );

    expect(text).toBe("from:file:///cache/contacts.csv");
    expect(nativeReader).toHaveBeenCalledWith("file:///cache/contacts.csv");
  });
});
