
import {
  Clock3,
  Sparkles,
  Plus,
  ArrowUpRight,
  FileText
} from "lucide-react";

function HomePage({
  notes,
  openEditor,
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

          <button className="create-card" onClick={openEditor}>
            <div className="create-icon">
              <FileText size={22} />
            </div>
            <div>
              <h3>Завантажити файл</h3>
              <p>PDF, DOCX або фотографія</p>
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
        </div>
      </section>

      <section className="notes-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ТВОЯ БІБЛІОТЕКА</span>
            <h2>Останні конспекти</h2>
          </div>
          <button className="view-all">
            Усі конспекти <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="notes-grid">
          {notes.map((note) => (
            <article className="note-card" key={note.title}>
              <div className={`note-preview ${note.color}`}>
                <div className="preview-page">
                  <div className="preview-title">{note.title}</div>
                  <div className="preview-line"></div>
                  <div className="preview-line"></div>
                  <div className="preview-line short"></div>
                  <div className="preview-highlight"></div>
                  <div className="preview-line"></div>
                  <div className="preview-line short"></div>
                </div>
                <span className="page-count">{note.pages} стор.</span>
              </div>

              <div className="note-details">
                <div>
                  <span className="note-subject">{note.subject}</span>
                  <h3>{note.title}</h3>
                  <p>{note.date}</p>
                </div>
                <button className="more-button">•••</button>
              </div>
            </article>
          ))}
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
