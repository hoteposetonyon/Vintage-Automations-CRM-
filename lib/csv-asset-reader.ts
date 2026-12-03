export type CsvPickerAsset = {
  file?: { text: () => Promise<string> } | null;
  uri: string;
};

type CsvAssetReaderDependencies = {
  readNativeText: (uri: string) => Promise<string>;
  readWebUriText: (uri: string) => Promise<string>;
};

/**
 * Reads a picked CSV without evaluating native file APIs in the web route bundle.
 * Native readers are injected by the route and invoked only on a device.
 */
export async function readCsvPickerAsset(
  asset: CsvPickerAsset,
  platform: "web" | "native",
  dependencies: CsvAssetReaderDependencies,
) {
  if (platform === "web") {
    return asset.file ? asset.file.text() : dependencies.readWebUriText(asset.uri);
  }
  return dependencies.readNativeText(asset.uri);
}
