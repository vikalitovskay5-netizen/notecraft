
import { useMemo, useState } from "react";
import {
  Clock3,
  Sparkles,
  Plus,
  ArrowUpRight,
  FileText,
  Search,
  Trash2
} from "lucide-react";

function HomePage({
  notes,
  openEditor,
  openNote,
  deleteNote,
  saveNote,
  duplicateNote,
  renameNote,
  downloadNote,
  importDocument,
  openTemplate,
  showAiDialog,
  setShowAiDialog,
  aiTopic,
  setAiTopic,
  aiProvider,
  saveAiProvider,
  aiModel,
  setAiModel,
  aiApiKey,
  saveAiKey,
  aiError,
  setAiError,
  aiLoading,
  generateNotes
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("updated");
  const [menuNoteId, setMenuNoteId] = useState(null);
  const [now] = useState(() => Date.now());
  const filteredNotes = useMemo(() => {
    const visible = notes.filter((note) => {
      const matchesQuery = `${note.title} ${note.text || ""}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
      const recent = now - (note.lastOpenedAt || 0) < 7 * 24 * 60 * 60 * 1000;
      const matchesFilter = filter === "archive" ? note.archived : filter === "favorite" ? note.favorite && !note.archived : filter === "recent" ? recent && !note.archived : !note.archived;
      return matchesQuery && matchesFilter;
    });
    return visible.sort((a, b) => sort === "title"
      ? (a.title || "").localeCompare(b.title || "", "uk")
      : sort === "created"
        ? (b.createdAt || 0) - (a.createdAt || 0)
        : sort === "pages"
          ? (b.pages || 0) - (a.pages || 0)
          : (b.updatedAt || 0) - (a.updatedAt || 0));
  }, [notes, query, filter, sort, now]);

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <div className="date-label">
            <Clock3 size={14} />
            ТВІЙ НАВЧАЛЬНИЙ ПРОСТІР
          </div>

          <h1>Час створювати<br />щось <span>гарне.</span></h1>

          <p>
            Перетворюй навчальні матеріали на красиві
            рукописні конспекти.
          </p>
        </div>

        <div className="welcome-decoration">
          <div className="decoration-paper">
            <span>dear diary,</span>
            <div className="paper-line"></div>
            <div className="paper-line short"></div>
            <div className="paper-line"></div>
            <div className="paper-line medium"></div>
            <div className="paper-heart">♡</div>
          </div>
          <Sparkles className="sparkle sparkle-one" size={23} />
          <Sparkles className="sparkle sparkle-two" size={16} />
        </div>
      </section>

      <section className="create-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ПОЧНИ ЗАРАЗ</span>
            <h2>Новий конспект</h2>
          </div>
          <span className="section-number">01 / CREATE</span>
        </div>

        <div className="create-grid">
          <button className="create-card primary-card" onClick={openEditor}>
            <div className="create-icon">
              <Plus size={23} />
            </div>
            <div>
              <h3>Створити конспект</h3>
              <p>Почни з чистого аркуша</p>
            </div>
            <ArrowUpRight className="card-arrow" size={20} />
          </button>

          <button className="create-card" onClick={() => document.getElementById("note-import")?.click()}>
            <div className="create-icon">
              <FileText size={22} />
            </div>
            <div>
              <h3>Імпортувати файл</h3>
              <p>TXT, MD або HTML</p>
            </div>
            <ArrowUpRight className="card-arrow" size={20} />
          </button>

          <button
            className="create-card"
            onClick={() => {
              setAiError("");
              setShowAiDialog(true);
            }}
          >
            <div className="create-icon">
              <Sparkles size={22} />
            </div>
            <div>
              <h3>Генерація за темою</h3>
              <p>Дозволь AI підготувати текст</p>
            </div>
            <ArrowUpRight className="card-arrow" size={20} />
          </button>

          <button className="create-card template-card" onClick={() => openTemplate("lecture")}>
            <div className="create-icon"><FileText size={22} /></div>
            <div><h3>Створити за шаблоном</h3><p>Структура конспекту лекції</p></div>
            <ArrowUpRight className="card-arrow" size={20} />
          </button>
        </div>
      </section>

      <input id="note-import" className="visually-hidden" type="file" accept=".txt,.md,.html,.htm,text/plain,text/markdown,text/html" onChange={(event) => { importDocument(event.target.files?.[0]); event.target.value = ""; }} />

      <section className="notes-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ТВОЯ БІБЛІОТЕКА</span>
            <h2>Останні конспекти</h2>
          </div>
          <button className="view-all" onClick={() => document.getElementById("note-search")?.focus()}>
            Усі конспекти <ArrowUpRight size={16} />
          </button>
        </div>

        <label className="library-search" htmlFor="note-search">
          <Search size={17} />
          <input id="note-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Пошук за назвою або текстом" />
        </label>
        <div className="library-tools">
          <div className="library-filters" aria-label="Фільтр конспектів">
            {[['all', 'Усі'], ['favorite', 'Обрані'], ['recent', 'Нещодавно відкриті'], ['archive', 'Архів']].map(([value, label]) => <button key={value} className={filter === value ? "selected" : ""} onClick={() => setFilter(value)}>{label}</button>)}
          </div>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Сортування конспектів">
            <option value="updated">За зміненням</option><option value="created">Нові створені</option><option value="title">За назвою</option><option value="pages">За сторінками</option>
          </select>
        </div>

        <div className="notes-grid">
          {filteredNotes.map((note) => (
            <article className="note-card" key={note.id} onClick={() => openNote(note)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") openNote(note); }}>
              <div className={`note-preview ${note.color}`}>
                <div className="preview-page">
                  <div className="preview-title">{note.title || "Мій конспект"}</div>
                  {(note.text || "Додай текст у редакторі, щоб побачити його тут.").slice(0, 260).split(/\s+/).reduce((rows, word) => {
                    const last = rows.at(-1) || "";
                    const next = last ? `${last} ${word}` : word;
                    if (next.length > 29) rows.push(word); else if (rows.length) rows[rows.length - 1] = next; else rows.push(next);
                    return rows;
                  }, []).slice(0, 8).map((row, rowIndex) => <div className={`preview-line${rowIndex % 3 === 2 ? " short" : ""}`} key={`${rowIndex}-${row.slice(0, 8)}`}>{row}</div>)}
                </div>
                <span className="page-count">{note.pages || ""} {note.pages ? "стор." : ""}</span>
              </div>

              <div className="note-details">
                <div>
                  <span className="note-subject">{note.subject || "Конспект"}</span>
                  <h3>{note.title || "Мій конспект"}</h3>
                  <p>{new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long" }).format(note.updatedAt ? new Date(note.updatedAt) : new Date())}</p>
                </div>
                <div className="note-menu-wrap">
                  <button className="more-button" title="Дії з конспектом" aria-label="Дії з конспектом" aria-expanded={menuNoteId === note.id} onClick={(event) => { event.stopPropagation(); setMenuNoteId(menuNoteId === note.id ? null : note.id); }}>•••</button>
                  {menuNoteId === note.id && <div className="note-menu" onClick={(event) => event.stopPropagation()}>
                    <button onClick={() => { openNote(note); setMenuNoteId(null); }}>Відкрити</button>
                    <button onClick={() => { renameNote(note); setMenuNoteId(null); }}>Перейменувати</button>
                    <button onClick={() => { duplicateNote(note); setMenuNoteId(null); }}>Створити копію</button>
                    <button onClick={() => { saveNote({ ...note, favorite: !note.favorite }); setMenuNoteId(null); }}>{note.favorite ? "Зняти обране" : "В обране"}</button>
                    <button onClick={() => { downloadNote(note); setMenuNoteId(null); }}>Завантажити TXT</button>
                    <button onClick={() => { saveNote({ ...note, archived: !note.archived }); setMenuNoteId(null); }}>{note.archived ? "Відновити з архіву" : "Архівувати"}</button>
                    <button className="danger" onClick={() => { if (window.confirm(`Видалити «${note.title || "Мій конспект"}»?`)) deleteNote(note.id); setMenuNoteId(null); }}><Trash2 size={14} /> Видалити</button>
                  </div>}
                </div>
              </div>
            </article>
          ))}
          {!filteredNotes.length && <p className="library-empty">{notes.length ? "За цим запитом нічого не знайдено." : "Тут поки немає конспектів. Створи перший — він збережеться автоматично."}</p>}
        </div>
      </section>

      {showAiDialog && (
        <div
          className="ai-modal-backdrop"
          onClick={() => setShowAiDialog(false)}
        >
          <section
            className="ai-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="ai-modal-close"
              onClick={() => setShowAiDialog(false)}
              aria-label="Закрити"
            >
              ×
            </button>

            <span className="eyebrow">AI NOTE MAKER</span>
            <h2>Конспект за темою</h2>
            <p>
              Модель створить чернетку, яку можна відредагувати
              та оформити в редакторі.
            </p>

            <label htmlFor="ai-topic">Тема</label>
            <textarea
              id="ai-topic"
              value={aiTopic}
              onChange={(event) => setAiTopic(event.target.value)}
              placeholder="Наприклад: фотосинтез, закони Ньютона, Київська Русь…"
            />

            <label htmlFor="ai-provider">AI-сервис</label>
            <select
              id="ai-provider"
              value={aiProvider}
              onChange={(event) => saveAiProvider(event.target.value)}
            >
              <option value="ollama">Ollama на компьютере · без ключа</option>
              <option value="groq">Groq API · быстрый бесплатный тариф</option>
              <option value="openrouter">OpenRouter API · модели :free</option>
            </select>

            <label htmlFor="ai-model">
              {aiProvider === "ollama" ? "Локальная модель" : "ID модели"}
            </label>

            {aiProvider === "ollama" ? (
              <select
                id="ai-model"
                value={aiModel}
                onChange={(event) => {
                  setAiModel(event.target.value);
                  localStorage.setItem("notecraft-ai-model", event.target.value);
                }}
              >
                <option value="qwen2.5:0.5b">Qwen 2.5 · 0.5B (398 MB)</option>
                <option value="qwen2.5:1.5b">Qwen 2.5 · 1.5B (986 MB)</option>
                <option value="qwen2.5:7b">Qwen 2.5 · 7B (4.7 GB)</option>
              </select>
            ) : (
              <input
                id="ai-model"
                value={aiModel}
                onChange={(event) => {
                  setAiModel(event.target.value);
                  localStorage.setItem("notecraft-ai-model", event.target.value);
                }}
                placeholder="ID модели сервиса"
              />
            )}

            {aiProvider === "ollama" ? (
              <small>
                Нужна{" "}
                <a href="https://ollama.com/download" target="_blank" rel="noreferrer">
                  Ollama
                </a>
                . Модель должна быть загружена на этот компьютер.
              </small>
            ) : (
              <>
                <label htmlFor="ai-api-key">API-ключ</label>
                <input
                  id="ai-api-key"
                  type="password"
                  autoComplete="off"
                  value={aiApiKey}
                  onChange={(event) => saveAiKey(event.target.value)}
                  placeholder="Вставь ключ от провайдера"
                />

                <small>
                  Ключ зберігається лише в поточній сесії браузера.
                  Текст надсилається вибраному AI-сервісу.{" "}
                  {aiProvider === "groq" ? (
                    <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer">
                      Отримати ключ Groq
                    </a>
                  ) : (
                    <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">
                      Отримати ключ OpenRouter
                    </a>
                  )}
                </small>
              </>
            )}

            {aiError && <p className="ai-error">{aiError}</p>}

            <button
              className="export-button ai-generate-button"
              onClick={generateNotes}
              disabled={aiLoading || !aiTopic.trim()}
            >
              {aiLoading ? "Створюю конспект…" : "Згенерувати конспект"}
            </button>
          </section>
        </div>
      )}

      <footer className="footer">
        <span>NOTECRAFT © 2026</span>
        <span>З думкою про кожну сторінку ♡</span>
      </footer>
    </div>
  );
}

export default HomePage;
