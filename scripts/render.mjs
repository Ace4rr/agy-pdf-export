#!/usr/bin/env node

/**
 * Antigravity 2.0 Export Engine (1-to-1 UI Styled)
 * Converts Markdown files, chat slices (:::user blocks), or Antigravity artifacts
 * to dark-themed PDF and standalone HTML.
 * Themes: Catppuccin Macchiato (default) and Tokyo Night
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { marked } from 'marked';
import Prism from 'prismjs';
import loadLanguages from 'prismjs/components/index.js';

// Preload commonly used syntax highlighting languages
loadLanguages([
  'c', 'cpp', 'bash', 'powershell', 'javascript', 'typescript', 'python',
  'rust', 'json', 'css', 'yaml', 'markdown', 'sql', 'html', 'toml', 'go', 'java', 'diff'
]);

const LANG_ALIASES = {
  'c++': 'cpp',
  'sh': 'bash',
  'zsh': 'bash',
  'shell': 'bash',
  'ps1': 'powershell',
  'pwsh': 'powershell',
  'py': 'python',
  'rs': 'rust',
  'js': 'javascript',
  'mjs': 'javascript',
  'cjs': 'javascript',
  'ts': 'typescript',
  'yml': 'yaml',
  'md': 'markdown',
  'golang': 'go'
};

function ensurePrismLanguage(lang) {
  if (!lang) return null;
  const normalized = LANG_ALIASES[lang] || lang;
  if (Prism.languages[normalized]) return normalized;
  try {
    loadLanguages([normalized]);
    if (Prism.languages[normalized]) return normalized;
  } catch (e) {
    // Unsupported or unknown Prism language — fall back to plain escaped text
  }
  return null;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const THEMES = {
  catppuccin: {
    name: 'Catppuccin Macchiato',
    cssFile: path.join(ROOT_DIR, 'assets', 'theme-catppuccin.css'),
    bgColor: '#24273A',
    textColor: '#CAD3F5',
    accentColor: '#C6A0F6',
    borderColor: '#48495B',
    surfaceColor: '#333446',
    lineColor: '#8AADF4',
    noteBgColor: '#3B3D52'
  },
  tokyonight: {
    name: 'Tokyo Night',
    cssFile: path.join(ROOT_DIR, 'assets', 'theme-tokyonight.css'),
    bgColor: '#1A1B26',
    textColor: '#A9B1D6',
    accentColor: '#7DCFFF',
    borderColor: '#414868',
    surfaceColor: '#24283B',
    lineColor: '#7DCFFF',
    noteBgColor: '#292E42'
  }
};

const AT_ICON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/></svg>`;
const COPY_ICON_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`;
const EXT_LINK_SVG = `<svg class="ext-link-icon" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`;

const FILE_EXT_RE = /\.(html|htm|css|scss|js|mjs|cjs|ts|tsx|jsx|md|mdx|pdf|py|rs|c|h|cpp|hpp|json|toml|yaml|yml|sh|ps1|txt)(#.*)?$/i;

function getFileIconSvg(ext) {
  const e = (ext || '').toLowerCase();
  if (e === 'css' || e === 'scss' || e === 'json') {
    return `<span class="file-icon" style="color:#7dc4e4;font-family:var(--font-mono);font-size:11px;font-weight:700;">{}</span>`;
  }
  if (e === 'html' || e === 'htm') {
    return `<span class="file-icon" style="color:#f5a97f;font-family:var(--font-mono);font-size:10px;font-weight:700;">&lt;/&gt;</span>`;
  }
  if (e === 'js' || e === 'mjs' || e === 'cjs') {
    return `<span class="file-icon" style="color:#eed49f;font-family:var(--font-sans);font-size:10px;font-weight:700;">JS</span>`;
  }
  if (e === 'ts' || e === 'tsx') {
    return `<span class="file-icon" style="color:#8aadf4;font-family:var(--font-sans);font-size:10px;font-weight:700;">TS</span>`;
  }
  if (e === 'md' || e === 'mdx') {
    return `<span class="file-icon" style="color:#8aadf4;font-family:var(--font-sans);font-size:10px;font-weight:700;">M↓</span>`;
  }
  if (e === 'pdf') {
    return `<span class="file-icon" style="color:#ed8796;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15h1.5a1.5 1.5 0 0 0 0-3H9v6"/></svg></span>`;
  }
  return `<span class="file-icon" style="color:#939ab7;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></span>`;
}

function findBrowserBinary() {
  const customPath = process.env.CHROME_BIN || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (customPath && fs.existsSync(customPath)) return customPath;

  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/microsoft-edge'
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function findLatestArtifact() {
  const home = process.env.USERPROFILE || process.env.HOME || '';
  const brainDir = path.join(home, '.gemini', 'antigravity', 'brain');
  if (!fs.existsSync(brainDir)) return null;

  try {
    const sessions = fs.readdirSync(brainDir, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => ({
        name: d.name,
        time: fs.statSync(path.join(brainDir, d.name)).mtimeMs
      }))
      .sort((a, b) => b.time - a.time);

    for (const session of sessions) {
      const sessionPath = path.join(brainDir, session.name);
      const files = fs.readdirSync(sessionPath)
        .filter(f => f.endsWith('.md'))
        .map(f => ({
          path: path.join(sessionPath, f),
          time: fs.statSync(path.join(sessionPath, f)).mtimeMs
        }))
        .sort((a, b) => b.time - a.time);

      if (files.length > 0) {
        return files[0].path;
      }
    }
  } catch (err) {
    // ignore
  }
  return null;
}

function setupMarkedRenderer() {
  const renderer = new marked.Renderer();

  renderer.code = function ({ text, lang }) {
    const language = (lang || '').trim().toLowerCase();

    if (language === 'mermaid') {
      return `<div class="mermaid">\n${text}\n</div>`;
    }

    const prismLang = ensurePrismLanguage(language);
    let highlighted = text;
    if (prismLang && Prism.languages[prismLang]) {
      try {
        highlighted = Prism.highlight(text, Prism.languages[prismLang], prismLang);
      } catch (e) {
        highlighted = text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      }
    } else {
      highlighted = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    const displayLang = language || 'text';
    return `<div class="code-block">
  <div class="code-header">
    <span class="code-lang">${displayLang}</span>
    <div class="code-actions">
      <span class="code-icon-static">${AT_ICON_SVG}</span>
      <button class="code-btn copy-btn" title="Copy code">${COPY_ICON_SVG}</button>
    </div>
  </div>
  <pre><code class="language-${prismLang || displayLang}">${highlighted}</code></pre>
</div>`;
  };

  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const safeHref = href || '';
    const titleAttr = title ? ` title="${title.replace(/"/g, '&quot;')}"` : '';

    const extMatch = safeHref.match(FILE_EXT_RE);
    const isFileUri = safeHref.startsWith('file:');
    const isHttp = /^https?:\/\//i.test(safeHref);

    if (isFileUri || (!isHttp && extMatch)) {
      const ext = extMatch ? extMatch[1] : '';
      return `<a class="file-link" href="${safeHref}"${titleAttr}>${getFileIconSvg(ext)}<span>${text}</span></a>`;
    }

    if (isHttp) {
      return `<a class="ext-link" href="${safeHref}"${titleAttr}>${text}${EXT_LINK_SVG}</a>`;
    }

    return `<a href="${safeHref}"${titleAttr}>${text}</a>`;
  };

  renderer.blockquote = function ({ tokens }) {
    const body = this.parser.parse(tokens);
    const alertMatch = body.match(/^<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\s*<br\s*\/?>)?([\s\S]*?)<\/p>/i);
    
    if (alertMatch) {
      const type = alertMatch[1].toLowerCase();
      const content = alertMatch[2].trim();
      const labels = {
        note: 'Примечание',
        tip: 'Совет',
        important: 'Важно',
        warning: 'Внимание',
        caution: 'Предупреждение'
      };
      const title = labels[type] || type.toUpperCase();
      return `<div class="callout callout-${type}"><div class="callout-title">${title}</div><p>${content}</p></div>`;
    }

    return `<blockquote>${body}</blockquote>`;
  };

  marked.use({
    renderer,
    gfm: true,
    breaks: false
  });
}

/**
 * Splits markdown outside triple-backtick code fences into segments:
 *   - normal assistant/document markdown
 *   - `:::user ... :::` or `<!-- user --> ... <!-- /user -->` blocks
 * Each user block is rendered as an Antigravity `.user-message` bubble.
 */
function renderMarkdownWithDialogBlocks(markdownContent) {
  const lines = markdownContent.split(/\r?\n/);
  const segments = [];
  let buffer = [];
  let inUserBlock = false;
  let userEndStyle = null; // 'colon' or 'comment'
  let inCodeFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    // Track code fences (``` or ~~~) so :::user inside code examples isn't parsed
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inCodeFence) {
        inCodeFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && trimmed === marker) {
        inCodeFence = false;
        fenceChar = '';
        fenceLen = 0;
      }
      buffer.push(line);
      continue;
    }

    if (!inCodeFence) {
      if (!inUserBlock && (trimmed === ':::user' || trimmed === '<!-- user -->')) {
        if (buffer.length > 0) {
          segments.push({ type: 'markdown', content: buffer.join('\n') });
          buffer = [];
        }
        inUserBlock = true;
        userEndStyle = trimmed === ':::user' ? 'colon' : 'comment';
        continue;
      }

      if (
        inUserBlock &&
        ((userEndStyle === 'colon' && trimmed === ':::') ||
          (userEndStyle === 'comment' && trimmed === '<!-- /user -->'))
      ) {
        segments.push({ type: 'user', content: buffer.join('\n') });
        buffer = [];
        inUserBlock = false;
        userEndStyle = null;
        continue;
      }
    }

    buffer.push(line);
  }

  if (buffer.length > 0) {
    segments.push({ type: inUserBlock ? 'user' : 'markdown', content: buffer.join('\n') });
  }

  return segments
    .map(seg => {
      if (!seg.content.trim()) return '';
      const html = marked.parse(seg.content);
      if (seg.type === 'user') {
        return `<div class="user-message">\n${html}\n</div>`;
      }
      return html;
    })
    .filter(Boolean)
    .join('\n');
}

export async function exportDocument(options = {}) {
  const {
    inputPath,
    format = 'all',
    theme = 'catppuccin',
    outDir
  } = options;

  if (!inputPath || !fs.existsSync(inputPath)) {
    throw new Error(`Файл не найден: ${inputPath}`);
  }

  const selectedTheme = THEMES[theme.toLowerCase()] || THEMES.catppuccin;
  const themeCss = fs.readFileSync(selectedTheme.cssFile, 'utf-8');
  const templateHtml = fs.readFileSync(path.join(ROOT_DIR, 'templates', 'document.html'), 'utf-8');

  const markdownContent = fs.readFileSync(inputPath, 'utf-8');

  const h1Match = markdownContent.match(/^#\s+(.+)$/m);
  const parsedTitle = h1Match ? h1Match[1].trim() : path.basename(inputPath, path.extname(inputPath));

  setupMarkedRenderer();
  const parsedContent = renderMarkdownWithDialogBlocks(markdownContent);

  let finalHtml = templateHtml
    .replaceAll('{{TITLE}}', parsedTitle)
    .replaceAll('{{THEME_CSS}}', themeCss)
    .replaceAll('{{BG_COLOR}}', selectedTheme.bgColor)
    .replaceAll('{{TEXT_COLOR}}', selectedTheme.textColor)
    .replaceAll('{{ACCENT_COLOR}}', selectedTheme.accentColor)
    .replaceAll('{{BORDER_COLOR}}', selectedTheme.borderColor)
    .replaceAll('{{SURFACE_COLOR}}', selectedTheme.surfaceColor)
    .replaceAll('{{LINE_COLOR}}', selectedTheme.lineColor)
    .replaceAll('{{NOTE_BG_COLOR}}', selectedTheme.noteBgColor)
    .replaceAll('{{CONTENT}}', parsedContent);

  const baseName = path.basename(inputPath, path.extname(inputPath));
  const targetDir = outDir ? path.resolve(outDir) : path.dirname(inputPath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const htmlOutputPath = path.join(targetDir, `${baseName}.html`);
  const pdfOutputPath = path.join(targetDir, `${baseName}.pdf`);

  const results = {
    title: parsedTitle,
    theme: selectedTheme.name,
    files: []
  };

  fs.writeFileSync(htmlOutputPath, finalHtml, 'utf-8');

  if (format === 'html' || format === 'all') {
    results.files.push({ type: 'HTML', path: htmlOutputPath });
  }

  if (format === 'pdf' || format === 'all') {
    const browserBin = findBrowserBinary();
    if (!browserBin) {
      console.warn('Предупреждение: Google Chrome или Microsoft Edge не найдены. PDF не может быть сгенерирован автоматически.');
    } else {
      const fileUrl = 'file:///' + htmlOutputPath.replace(/\\/g, '/');
      const chromeArgs = [
        '--headless=new',
        '--disable-gpu',
        '--allow-file-access-from-files',
        '--run-all-compositor-stages-before-draw',
        '--virtual-time-budget=4000',
        '--no-pdf-header-footer',
        `--print-to-pdf=${pdfOutputPath}`,
        fileUrl
      ];

      try {
        execFileSync(browserBin, chromeArgs, { stdio: 'pipe', timeout: 30000 });
        if (fs.existsSync(pdfOutputPath)) {
          results.files.push({ type: 'PDF', path: pdfOutputPath });
        }
      } catch (err) {
        console.error('Ошибка генерации PDF через Chrome:', err.message);
      }
    }
  }

  return results;
}

async function cli() {
  const args = process.argv.slice(2);
  let inputPath = null;
  let format = 'all';
  let theme = 'catppuccin';
  let outDir = null;

  for (const arg of args) {
    if (arg.startsWith('--format=')) {
      format = arg.split('=')[1];
    } else if (arg.startsWith('--theme=')) {
      theme = arg.split('=')[1];
    } else if (arg.startsWith('--out=')) {
      outDir = arg.split('=')[1];
    } else if (arg === '--artifact' || arg === '--last-artifact') {
      inputPath = findLatestArtifact();
    } else if (!arg.startsWith('--')) {
      inputPath = arg;
    }
  }

  if (!inputPath) {
    inputPath = findLatestArtifact();
    if (inputPath) {
      console.log(`[Auto-detect] Выбран последний артефакт: ${inputPath}`);
    } else {
      console.error('Использование: node scripts/render.mjs <file.md> [--format=all|html|pdf] [--theme=catppuccin|tokyonight] [--out=dir]');
      process.exit(1);
    }
  }

  try {
    const res = await exportDocument({ inputPath, format, theme, outDir });
    console.log(`\nУспешный экспорт: "${res.title}" [Тема: ${res.theme}]`);
    for (const f of res.files) {
      console.log(`  -> [${f.type}] ${f.path}`);
    }
  } catch (e) {
    console.error('Ошибка экспорта:', e.message);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  cli();
}
