# Демонстрация стилей Antigravity Export

Документ создан для проверки точности экспорта в **HTML** и **PDF** с сохранением палитры **Catppuccin Macchiato**, типографики **Google Sans** и подсветки синтаксиса.

> [!NOTE]
> Настройки редактора из раздела *Appearance*: фон `#24273A`, основной текст `#CAD3F5`, акцентный цвет `#C6A0F6`, базовый шрифт `Google Sans` (14px).

---

## 1. Списки и контрольные списки задач

План проверки оформления документа:
- [x] Применение базового шрифта Google Sans
- [x] Подавление белых системных полей `@page { margin: 0 }`
- [x] Тёмный фон `#24273A` при печати через Chrome Headless
- [ ] Экспорт с альтернативной темой Tokyo Night

---

## 2. Сравнение параметров тем оформления

| Параметр | Catppuccin Macchiato (Любимая) | Tokyo Night | Назначение |
| :--- | :--- | :--- | :--- |
| **Фон (Base)** | `#24273A` | `#1A1B26` | Основной фон страниц и PDF |
| **Фон блоков (Mantle)** | `#1E2030` | `#24283B` | Подложка кода и таблиц |
| **Основной текст** | `#CAD3F5` | `#A9B1D6` | Читаемый контрастный текст |
| **Главный акцент** | `#C6A0F6` (Mauve) | `#7DCFFF` (Cyan) | Заголовки H1, маркеры |
| **Шрифт текста** | `Google Sans` | `Inter` / `System UI` | Фирменная типографика |

---

## 3. Блоки кода с подсветкой синтаксиса

### Пример на Python:
```python
import sys
from pathlib import Path

def export_styled_document(input_path: Path, theme: str = "catppuccin") -> dict:
    """Экспорт Markdown в HTML и PDF с сохранением тёмной темы."""
    print(f"Обработка файла: {input_path} с темой {theme}")
    return {"status": "success", "theme": theme, "background": "#24273A"}

if __name__ == "__main__":
    result = export_styled_document(Path("sample.md"))
    print(f"Готово: {result}")
```

### Пример на JavaScript:
```javascript
// Конфигурация запуска headless Chromium
const chromeArgs = [
  '--headless=new',
  '--virtual-time-budget=2500',
  '--no-pdf-header-footer',
  '--print-to-pdf=output.pdf'
];

console.log('Параметры печати в PDF:', chromeArgs);
```

---

## 4. Диаграмма архитектуры (Mermaid)

```mermaid
flowchart LR
    MD["Markdown (.md)"] --> Parser["Marked + PrismJS"]
    Parser --> Template["HTML5 + Catppuccin CSS"]
    Template --> HTMLOut["Вывод: doc.html (Offline)"]
    Template --> Chrome["Chrome Headless (--headless=new)"]
    Chrome --> PDFOut["Вывод: doc.pdf (Dark Theme)"]
```

> [!TIP]
> Все диаграммы Mermaid автоматически рендерятся в тёмной теме с цветами вашей активной палитры `#24273A`.
