# Antigravity Export Styled

> Агентский скилл (Skill) для **Antigravity 2.0** и **Antigravity CLI**: экспорт Markdown-документов и артефактов в тёмные **PDF** и автономные **HTML** с точным сохранением оформления редактора.

---

## Возможности

* 🎨 **Тёмное оформление редактора из коробки**:
  * **Catppuccin Macchiato** (по умолчанию): фон `#24273A`, текст `#CAD3F5`, акцент `#C6A0F6` (Mauve), подложка кода `#1E2030`.
  * **Tokyo Night**: фон `#1A1B26`, акценты `#7DCFFF` / `#BB9AF7`, текст `#A9B1D6`.
* ✍️ **Типографика**: `Google Sans` (14px) с fallback на `Inter` и моноширинный `JetBrains Mono` для блоков кода.
* 📄 **Безупречная печать в PDF**:
  * Жёсткое подавление белых системных полей (`@page { margin: 0; background: var(--bg-base); }`).
  * Полное сохранение фона и синтаксических цветов (`printBackground: true`, `print-color-adjust: exact`).
* 📊 **Поддержка диаграмм Mermaid**: автоматический тёмный рендеринг без чёрных нечитаемых линий.
* 💬 **Стилизованные Callouts**: блоки `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`.
* ⚡ **Без тяжелых внешних движков**: использует уже установленный локальный Google Chrome или Microsoft Edge в режиме `--headless=new`.

---

## Структура репозитория

```text
export-styled/
├── SKILL.md                 # Описание скилла и триггеры для агента Antigravity
├── README.md                # Документация репозитория
├── package.json             # Конфигурация зависимостей (marked, prismjs)
├── .gitignore               # Игнорируемые файлы (node_modules, etc.)
├── assets/
│   ├── theme-catppuccin.css # Любимая тема Catppuccin Macchiato + Google Sans
│   └── theme-tokyonight.css # Тема Tokyo Night
├── templates/
│   └── document.html        # Каркас с автоинициализацией Mermaid и инлайн-стилями
├── scripts/
│   └── render.mjs           # Движок экспорта (Markdown -> HTML -> Chrome PDF)
└── examples/
    └── sample-document.md   # Демонстрационный документ со всеми элементами
```

---

## Установка

### 1. Установка зависимостей (разово)
В папке скилла выполните:
```bash
npm install
```

### 2. Подключение к Antigravity 2.0

* **Для всех проектов (Глобально):**
  Скопируйте папку `export-styled` в:
  * **Windows**: `%USERPROFILE%\.gemini\config\skills\export-styled\`
  * **macOS/Linux**: `~/.gemini/config/skills/export-styled/`

* **Для конкретного проекта (Локально):**
  Поместите папку в `.agents/skills/export-styled/` в корне вашего проекта.

---

## Использование в чате Antigravity

После установки вы можете обращаться к агенту естественным языком или через слэш-команду:

* *«Экспортируй текущий артефакт в PDF»*
* *«Экспортируй файл docs/architecture.md в HTML и PDF»*
* `/export-styled README.md`
* `/export-styled --theme=tokyonight --format=pdf`

---

## Использование из командной строки (CLI)

```bash
# Экспорт Markdown-файла в оба формата (HTML и PDF)
node scripts/render.mjs path/to/document.md

# Экспорт с темой Tokyo Night
node scripts/render.mjs path/to/document.md --theme=tokyonight

# Экспорт только в PDF
node scripts/render.mjs path/to/document.md --format=pdf

# Экспорт последнего сгенерированного артефакта диалога
node scripts/render.mjs --artifact
```

---

## Лицензия

MIT
