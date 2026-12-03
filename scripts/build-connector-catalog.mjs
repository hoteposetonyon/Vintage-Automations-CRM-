import { readFile, writeFile } from "node:fs/promises";

const sourcePath = "/home/ubuntu/upload/manus_connector_catalog.md";
const targetPath = "/home/ubuntu/vintage-automations-crm/lib/connector-catalog.ts";
const source = await readFile(sourcePath, "utf8");
let category = "";
const connectors = [];

for (const line of source.split(/\r?\n/)) {
  const categoryMatch = line.match(/^##\s+(.+)$/);
  if (categoryMatch) {
    category = categoryMatch[1].trim();
    continue;
  }
  const connectorMatch = line.match(/^\|\s+\*\*(.+?)\*\*\s+\|\s+(.+?)\s+\|$/);
  if (connectorMatch && category) {
    connectors.push({
      id: connectorMatch[1].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      name: connectorMatch[1],
      category,
      description: connectorMatch[2],
    });
  }
}

const sourceConnectorCount = connectors.length;
const explicitlyRequestedConnectors = [
  {
    id: "whatsapp-business-cloud",
    name: "WhatsApp Business Cloud",
    category: "Communication",
    description: "Meta WhatsApp Business Cloud API for approval-gated business messaging and conversation events.",
  },
];
for (const connector of explicitlyRequestedConnectors) {
  if (!connectors.some((item) => item.id === connector.id || item.name.toLowerCase() === connector.name.toLowerCase())) connectors.push(connector);
}

const output = `// Generated from /home/ubuntu/upload/manus_connector_catalog.md plus explicitly requested CRM providers. Do not hand-edit.\n\nexport const VINTAGE_CONNECTOR_CATALOG = ${JSON.stringify(connectors, null, 2)} as const;\n\nexport type VintageConnectorCatalogItem = (typeof VINTAGE_CONNECTOR_CATALOG)[number];\n\n/** The supplied document declares 348 integrations but contains this many named table rows. */\nexport const VINTAGE_CONNECTOR_SOURCE_DECLARED_COUNT = 348;\nexport const VINTAGE_CONNECTOR_SOURCE_ROW_COUNT = ${sourceConnectorCount};\nexport const VINTAGE_CONNECTOR_COUNT = VINTAGE_CONNECTOR_CATALOG.length;\n`;
await writeFile(targetPath, output, "utf8");
console.log(`Generated ${connectors.length} connectors at ${targetPath}`);
