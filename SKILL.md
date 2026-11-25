---
name: export-styled
description: >-
  Exports Markdown files, Antigravity artifacts, single assistant responses, condensed
  summaries/cheat-sheets, or conversation slices (with Antigravity-styled user bubbles) to
  dark-themed PDF and standalone HTML preserving editor styles (Catppuccin Macchiato #24273A and
  Tokyo Night #1A1B26), Google Sans typography (13px), syntax highlighting, and Mermaid diagrams.
  Use when the user asks to export a document, artifact, response, dialog range, summary, or note
  to PDF, HTML, or in editor styling.
---

# Export Styled (Catppuccin & Tokyo Night)

Exports Markdown files, Antigravity artifacts, exact assistant replies, structured study/defense summaries, or conversation ranges into standalone dark-themed **HTML** and **PDF** preserving Antigravity 2.0's exact visual appearance (`#24273A` base, `#333446` code/table surfaces, `Google Sans 13px`, file-link badges, user message bubbles, and dark Mermaid diagrams).

---

## Export Modes (`raw` / `summary` / `dialog`)

Choose the mode matching the user's request. If the user runs bare `/export-styled` without specifying a file or clarifying intent, ask a brief 1-line question offering the 3 modes below.

### 1. `raw` — Direct Verbatim Export of a Single Response
* **When to use:** User says *"просто экспортируй ответ"*, *"тупой экспорт ответа"*, *"без изменений"*, `--mode=raw`, or points to a specific `.md` file/artifact to render as-is.
* **Strict rules:**
  1. If exporting a file/artifact directly, pass its path straight to `render.mjs`.
  2. If exporting a model response from the current conversation, write its **exact verbatim Markdown** into a `.md` file (e.g., in the workspace or `<artifact_dir>/scratch/export.md`) **without rewriting, summarizing, rewording, or adding extra sections/code**.

### 2. `summary` — Report / Cheat Sheet / Defense Notes
* **When to use:** User asks for *"конспект"*, *"доклад"*, *"саммари"*, *"для защиты"*, *"шпаргалка"*, `--mode=summary`.
* **Scope:** Can target **a single response** (`--scope=message`) OR **the entire dialog** (`--scope=dialog`), depending on what the user asks.
* **Strict code rule:**
  * **NEVER attach full source-code file listings** to a summary/cheat-sheet unless the user explicitly asks for full code.
  * Include only **concise, high-signal code excerpts (5–15 lines)** showing the critical logic, syscalls, or diffs, paired with comparison tables, Mermaid sequence/flow diagrams, and Q&A blocks.

### 3. `dialog` — Conversation Slice Export (User + Assistant)
* **When to use:** User asks to export a range of messages (*"экспортируй диалог от сообщения X до Y"*, *"промежуток переписки с моими сообщениями"*, `--mode=dialog`).
* **Strict rules:**
  1. Extract the requested turns **verbatim** (preserving the user's words and the assistant's replies).
  2. Wrap **every user message** inside a `:::user ... :::` block so `render.mjs` renders it as an authentic Antigravity user prompt bubble (`#2E3144` rounded card):
     ```markdown
     :::user
     Текст сообщения пользователя...
     :::

     Текст ответа модели...

     ---
     ```
  3. Separate distinct turns with `---` when exporting multiple exchanges.

---

## Execution Steps

1. **Prepare the input `.md` file** according to the selected mode (`raw`, `summary`, or `dialog`), or resolve the target `.md` / latest artifact via `--artifact`.
2. **Run the rendering script**:
   ```bash
   node "<skill_directory>/scripts/render.mjs" "<path_to_markdown_file>" [options]
   ```
   **CLI Options:**
   - `--format=all` (default: generates both `.html` and `.pdf`)
   - `--format=pdf` (only PDF)
   - `--format=html` (only standalone offline HTML)
   - `--theme=catppuccin` (default: Catppuccin Macchiato `#24273A`, Google Sans)
   - `--theme=tokyonight` (Tokyo Night `#1A1B26`)
   - `--out=<directory>` (custom output folder; defaults to input file's directory)
3. **Verify & report**:
   - Confirm both output files exist on disk.
   - Return clickable `file:///` links for the generated HTML and PDF files.

---

## Rendering Capabilities
- **Pagination & Full Dark Bleed**: Fixed `#24273A` print layer + `14mm` top/bottom table spacers prevent white edges and top-of-page clipping; long code blocks flow cleanly across page boundaries without leaving blank boxes.
- **Dynamic Prism Highlighting**: Automatically loads any Prism-supported language (`c`, `cpp`, `rust`, `python`, `bash`, `powershell`, `js`, `ts`, `sql`, `toml`, `yaml`, etc.).
- **Dark Mermaid Diagrams**: Sequence diagram notes (`#3B3D52`), actors, and flowchart connectors (`#8AADF4`) stay high-contrast on dark surfaces.
- **Native Chrome/Edge Headless**: Zero external browser downloads; renders via installed Chrome or Edge.
