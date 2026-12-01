#set page(
  paper: "us-letter",
  margin: (top: 0.45in, bottom: 0.45in, left: 0.45in, right: 0.45in),
  numbering: "1 / 1",
)
#set text(font: "DejaVu Sans", size: 7.5pt)
#set par(leading: 0.18em)
#show raw: it => block(
  width: 100%,
  breakable: true,
  inset: 4pt,
  radius: 2pt,
  fill: rgb("f7f7f7"),
)[#text(font: "DejaVu Sans Mono", size: 5.7pt)[#it]]

= Vintage Automations CRM — Complete AI-Readable Source Handoff

This PDF is a paginated reference containing the same ordered Markdown handoff material. The Markdown files are the canonical copy-and-paste transfer format, while this PDF is provided for review and archival use.

#pagebreak()
#raw(read("00_MASTER_INDEX.md"), block: true)
#pagebreak()
#raw(read("01_ARCHITECTURE_AND_STATE.md"), block: true)
#pagebreak()
#raw(read("02_ASSET_MANIFEST.md"), block: true)
#pagebreak()
#raw(read("03_ROUTE_AND_ENVIRONMENT_INVENTORY.md"), block: true)
#pagebreak()
#raw(read("04_EXPORT_COMPLETENESS.md"), block: true)
#pagebreak()
#raw(read("Vintage_Automations_Code_Part_01.md"), block: true)
#pagebreak()
#raw(read("Vintage_Automations_Code_Part_02.md"), block: true)
#pagebreak()
#raw(read("Vintage_Automations_Code_Part_03.md"), block: true)
#pagebreak()
#raw(read("Vintage_Automations_Code_Part_04.md"), block: true)
#pagebreak()
#raw(read("Vintage_Automations_Code_Part_05.md"), block: true)
#pagebreak()
#raw(read("Vintage_Automations_Code_Part_06.md"), block: true)
