# Главные параллели, которые снимут страх перед синтаксисом Rust

Я составил для тебя методическое руководство в точно таком же формате, как твои лабораторные работы № 1 и № 2, но адаптированное под Rust и специфику твоего проекта **Cashflow** с опорой на твои знания **Python**. Ссылка на расписание: [Запланировано](https://gemini.google.com/scheduled).

---

## 1. Инструменты один в один:
- `uv` / `pyproject.toml` → `cargo` / `Cargo.toml`
- `ruff` / `pylint` → `cargo clippy` (компилятор и линтер подскажут 95% исправлений прямо в терминале)
- `pytest` → `cargo test`

## 2. Моделирование данных:
- Pydantic `BaseModel` → Обычный `struct` с атрибутами `#[derive(Serialize, Deserialize)]` от библиотеки `serde`.
- `Optional[T]` / `None` → `Option<T>` (`Some(val)` или `None`).
- `try` / `except` → `Result<T, E>` (`Ok(val)` или `Err(e)`) и оператор `?` для мгновенной передачи ошибки наверх.

## 3. Веб-сервер:
- `FastAPI` → `axum` (маршруты, валидация JSON и экстракторы параметров устроены концептуально идентично).
- `uvicorn` → `tokio` (асинхронный runtime).

---

## Сценарий 5. Вопросы по межкомандной интеграции (Команда 1 + 2 + 3)

> Суть: В чате обсуждалось разделение зон ответственности:
> - Команда 1 (мы) — расчетное ядро кэшфлоу.
> - Команда 2 — поставщик кривых ставок и стресс-сценариев.
> - Команда 3 — аналитика, синтетика и оркестрация 1,5 млн сделок.

- **Вопрос:** «Почему калькулятор не хранит кривые ставок у себя в базе?»
  - **Ответ:** «Чтобы не создавать распределённый монолит с тесной связностью. Калькулятор — это независимый compute engine. Кривые ставок поставляет сервис Команды 2. Наш CLI принимает их через флаг `--curves <файл> --scenario <base|stress>`, подставляя прогнозные значения вместо константы H3».
- **Вопрос:** «Как вы отдаёте данные Команде 3 для перерасчёта 1,5 млн сделок раз в сутки?»
  - **Ответ:** «Мы поддержали потоковый ввод-вывод через стандартные потоки: `--deals -` (чтение из `stdin`) и `--out -` (вывод в `stdout`). Воркер Команды 3 может передавать поток сделок через пайплайн `cat deals.csv | cfgen run --deals - --rates key_rate.csv --out - | clickhouse-client` без промежуточной записи гигабайтов на диск».

---

## Файлы проекта и таблица соответствий

- [assets/theme-catppuccin.css](file:///d:/Downloads/agy-skill/export-styled/assets/theme-catppuccin.css) — основная палитра Antigravity 2.0
- [templates/document.html](file:///d:/Downloads/agy-skill/export-styled/templates/document.html) — каркас HTML5 со встроенными стилями
- [scripts/render.mjs](file:///d:/Downloads/agy-skill/export-styled/scripts/render.mjs) — движок конвертации на Node.js
- [examples/sample-document.md](file:///d:/Downloads/agy-skill/export-styled/examples/sample-document.md) — тестовый Markdown
- [examples/sample-document.pdf](file:///d:/Downloads/agy-skill/export-styled/examples/sample-document.pdf) — экспортированный PDF

| Компонент | Python | Rust | Назначение |
| :--- | :--- | :--- | :--- |
| **Менеджер пакетов** | `uv` | `cargo` | Зависимости и сборка |
| **Сериализация** | `pydantic` | `serde` | Валидация JSON/CSV |
| **HTTP-фреймворк** | `FastAPI` | `axum` | REST API и маршруты |
| **Асинхронность** | `uvicorn` | `tokio` | Event loop |

---

## Шпаргалка быстрых команд для терминала на защите

```powershell
# 1. Посмотреть сделку № 22 вертикально без Excel:
cargo run --manifest-path engine/Cargo.toml -p cfgen -- inspect --deals testdata/deals/test_deals.csv --deal-id 22

# 2. Досрочное погашение 250 000 руб:
cargo run --manifest-path engine/Cargo.toml -p cfgen -- scenario --deals testdata/deals/test_deals.csv --rates testdata/rates/key_rate.csv --deal-id 22 --prepay 2022-11-20:250000

# 3. Схлопывание дублей тела в месяце:
cargo run --manifest-path engine/Cargo.toml -p cfgen -- scenario --deals testdata/deals/test_deals.csv --rates testdata/rates/key_rate.csv --deal-id 22 --clamp-monthly

# 4. Проверка эталонов (доказать, что расчет сошелся с точностью до 1 копейки):
cargo run --manifest-path engine/Cargo.toml -p cfgen -- verify --result engine/out/cashflow.csv --golden-dir testdata/golden
```

```bash
cd d:\Downloads\agy-skill\export-styled
git init
git add .
git commit -m "feat: initial commit for export-styled skill"
```

## Диаграмма пайплайна

```mermaid
flowchart LR
    MD["Markdown (.md)"] --> Parser["Marked + PrismJS"]
    Parser --> Template["HTML5 + Antigravity CSS"]
    Template --> HTMLOut["doc.html (Offline)"]
    Template --> Chrome["Chrome Headless"]
    Chrome --> PDFOut["doc.pdf (Multi-Page)"]
```
