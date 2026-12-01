# PDF Build Manifest

## Purpose

The Markdown parts are the canonical, AI-readable transfer format because they retain complete exact text files and paths. The PDF is a secondary, paginated reference of the same handoff material. It does not replace the Markdown for copying code.

## Source order

| Order | Input | Included content |
|---:|---|---|
| 1 | `00_MASTER_INDEX.md` | Scope, rules, file counts, tree, reading order |
| 2 | `01_ARCHITECTURE_AND_STATE.md` | Architecture, feature state, security, reconstruction guide |
| 3 | `02_ASSET_MANIFEST.md` | Binary asset manifest |
| 4 | `03_ROUTE_AND_ENVIRONMENT_INVENTORY.md` | Routes and environment variable names only |
| 5 | `04_EXPORT_COMPLETENESS.md` | File counts and part map |
| 6–11 | `Vintage_Automations_Code_Part_01.md` through `Vintage_Automations_Code_Part_06.md` | Every eligible source/configuration text file in exact-path order |

## PDF design decisions

The PDF uses portrait Letter pages, conservative margins, a legible sans-serif document face, and monospaced raw blocks. Long source lines are displayed in a compact monospaced reference format. The Markdown parts remain the authoritative copy-and-paste source representation.

## Verification plan

The build must compile with Typst. The resulting PDF must contain page metadata and be rendered for visual inspection. A separate completeness script compares source inventory entries to all `FILE:` headings in the Markdown parts and scans all output files for credential-pattern leaks before delivery.
