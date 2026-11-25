---
name: export-styled
description: >-
  Exports Markdown files or Antigravity artifacts to dark-themed PDF and standalone HTML
  preserving editor styles (Catppuccin Macchiato #24273A and Tokyo Night #1A1B26), Google Sans
  typography (14px), syntax highlighting, and Mermaid diagrams. Use when the user asks to export
  a document, artifact, plan, note, or report to PDF, HTML, or in editor styling.
---

# Export Styled (Catppuccin & Tokyo Night)

Exports any Markdown document or Antigravity artifact into standalone dark-themed **HTML** and high-resolution **PDF** preserving your exact editor appearance (Catppuccin Macchiato or Tokyo Night), typography (`Google Sans`, `14px`), syntax highlighting, callouts, and Mermaid diagrams.

## Quick Execution

When the user asks to export a document or artifact:

1. **Locate target file**:
   - If user specified a file path, use that path.
   - If user asks to "export this document / artifact / plan" or without arguments, run with `--artifact` to auto-detect the latest artifact from `~/.gemini/antigravity/brain/`.

2. **Run the rendering script**:
   ```bash
   node <skill_directory>/scripts/render.mjs "<path_to_markdown_file>" [options]
   ```

3. **Options**:
   - `--format=all` (default: generates both HTML and PDF)
   - `--format=pdf` (generates only PDF)
   - `--format=html` (generates only standalone offline HTML)
   - `--theme=catppuccin` (default: Catppuccin Macchiato `#24273A`, font: Google Sans)
   - `--theme=tokyonight` (Tokyo Night `#1A1B26`)
   - `--out=<directory>` (custom output directory; defaults to the input file's folder)

4. **Verify and report**:
   - Confirm that the files were generated on disk.
   - Output clickable file links in markdown using the `file:///` URI scheme.

## Key Design & Print Specifications

- **Background & Margins**: Enforces `@page { margin: 0; background: var(--bg-base); }` and `printBackground: true` to prevent white page edges or browser background stripping.
- **Typography**: Google Sans / Inter (`14px`, line-height `1.65`) with JetBrains Mono for code.
- **Code & Callouts**: Full syntax highlighting via Prism with Catppuccin / Tokyo Night tokens, and styled callout boxes for `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`.
- **Mermaid**: Automatically rendered with dark theme configuration matching the document palette.
- **Zero Heavy Browser Installs**: Uses local Google Chrome (`chrome.exe`) or Microsoft Edge (`msedge.exe`) in `--headless=new` mode.
