
import {
  Type,
  PenTool,
  Upload,
  Image,
  AlignLeft,
  Palette,
  Sparkles,
} from "lucide-react";

function EditorSettings({
  title,
  setTitle,
  handwritingStyles,
  font,
  setFont,
  uploadFont,
  backgroundPresets,
  background,
  setBackground,
  paperPattern,
  setPaperPattern,
  paperDimensions,
  paperSize,
  setPaperSize,
  orientation,
  setOrientation,
  uploadBackground,
  fontSize,
  setFontSize,
  lineHeight,
  setLineHeight,
  shownPageLineHeight,
  leftMargin,
  setLeftMargin,
  rightMargin,
  setRightMargin,
  topMargin,
  setTopMargin,
  bottomMargin,
  setBottomMargin,
  setText,
  ink,
  setInk,
  wordCount,
  text,
  fillCurrentPage,
  aiLoading,
  aiError,
}) {
  return (
    <section className="editor-controls">
      <nav className="editor-settings-nav" aria-label="Розділи налаштувань">
        {[
          ["settings-basic", "Основне"],
          ["settings-font", "Почерк"],
          ["settings-paper", "Фон"],
          ["settings-layout", "Поля"],
          ["settings-content", "Вміст"],
          ["settings-ink", "Колір"],
        ].map(([target, label]) => (
          <button
            key={target}
            type="button"
            onClick={() =>
              document.getElementById(target)?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              })
            }
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="control-section" id="settings-basic">
        <label>
          <Type size={16} />
          НАЗВА КОНСПЕКТУ
        </label>

        <input
          className="title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Назва конспекту..."
        />
      </div>

      <div className="control-section" id="settings-font">
        <label>
          <PenTool size={16} />
          ШРИФТ І ПОЧЕРК
        </label>

        <div className="font-options">
          {handwritingStyles.map((style) => (
            <button
              key={style.name}
              className={`font-option ${font === style.name ? "selected" : ""}`}
              onClick={() => setFont(style.name)}
            >
              <span style={{ fontFamily: style.family }}>
                Аа Бб Вв
              </span>
              <small>{style.label}</small>
            </button>
          ))}
        </div>

        <label className="upload-control">
          <Upload size={15} /> Додати свій шрифт
          <input
            type="file"
            accept=".ttf,.otf,.woff,.woff2,font/*"
            onChange={uploadFont}
          />
        </label>

        <small className="control-hint">
          Підтримуються TTF, OTF і WOFF.
        </small>
      </div>

      <div className="control-section" id="settings-paper">
        <label>
          <Image size={16} /> ПАПІР І ФОРМАТ
        </label>

        <div className="background-options" aria-label="Готові фони паперу">
          {backgroundPresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`background-option ${
                background === preset.src && paperPattern === preset.pattern
                  ? "selected"
                  : ""
              }`}
              onClick={() => {
                if (background.startsWith("blob:")) {
                  URL.revokeObjectURL(background);
                }

                localStorage.removeItem("notecraft-background-upload");
                setBackground(preset.src);
                setPaperPattern(preset.pattern);
              }}
              aria-pressed={
                background === preset.src && paperPattern === preset.pattern
              }
            >
              {preset.src ? (
                <img src={preset.src} alt="" />
              ) : (
                <span className={`background-swatch paper-swatch-${preset.pattern}`}>
                  Aa
                </span>
              )}
              <small>{preset.label}</small>
            </button>
          ))}
        </div>

        <div className="settings-grid">
          <select
            value={paperPattern}
            onChange={(e) => setPaperPattern(e.target.value)}
            aria-label="Розмітка паперу"
          >
            <option value="lined">У лінійку</option>
            <option value="grid">У клітинку</option>
            <option value="dots">У крапку</option>
            <option value="plain">Чистий аркуш</option>
          </select>

          <select
            value={paperSize}
            onChange={(e) => setPaperSize(e.target.value)}
            aria-label="Формат аркуша"
          >
            {Object.keys(paperDimensions).map((size) => (
              <option key={size} value={size}>
                {size === "Postcard" ? "Листівка" : size}
              </option>
            ))}
          </select>

          <select
            value={orientation}
            onChange={(e) => setOrientation(e.target.value)}
            aria-label="Орієнтація аркуша"
          >
            <option value="portrait">Книжкова</option>
            <option value="landscape">Альбомна</option>
          </select>
        </div>

        <label className="upload-control">
          <Upload size={15} /> Завантажити власний фон
          <input
            type="file"
            accept="image/*"
            onChange={uploadBackground}
          />
        </label>

        {background &&
          !backgroundPresets.some((preset) => preset.src === background) && (
            <button
              className="clear-background"
              onClick={() => {
                if (background.startsWith("blob:")) {
                  URL.revokeObjectURL(background);
                }

                localStorage.removeItem("notecraft-background-upload");
                setBackground("");
              }}
            >
              Прибрати власний фон
            </button>
          )}
      </div>

      <div className="control-section" id="settings-layout">
        <label>
          <Type size={16} /> РОЗМІР І ІНТЕРВАЛ
        </label>

        <div className="range-setting">
          <span>Розмір тексту</span>
          <strong>{fontSize} px</strong>
          <input
            type="range"
            min="14"
            max="32"
            value={fontSize}
            onChange={(e) => {
              const size = Number(e.target.value);
              setFontSize(size);
              setLineHeight((current) => Math.max(current, size + 2));
            }}
          />
        </div>

        <div className="range-setting">
          <span>Міжрядковий інтервал</span>
          <strong>{Math.round(shownPageLineHeight)} px</strong>
          <input
            type="range"
            min={fontSize + 2}
            max="50"
            value={Math.max(lineHeight, fontSize + 2)}
            onChange={(e) => setLineHeight(Number(e.target.value))}
          />
          <small className="control-hint">
            На неповній сторінці рядки автоматично розподіляються донизу.
          </small>
        </div>

        <div className="range-setting">
          <span>Ліве поле</span>
          <strong>{leftMargin} мм</strong>
          <input
            type="range"
            min="6"
            max="40"
            value={leftMargin}
            onChange={(e) => setLeftMargin(Number(e.target.value))}
          />
        </div>

        <div className="range-setting">
          <span>Праве поле</span>
          <strong>{rightMargin} мм</strong>
          <input
            type="range"
            min="6"
            max="40"
            value={rightMargin}
            onChange={(e) => setRightMargin(Number(e.target.value))}
          />
        </div>

        <div className="range-setting">
          <span>Верхнє поле</span>
          <strong>{topMargin} мм</strong>
          <input
            type="range"
            min="6"
            max="40"
            value={topMargin}
            onChange={(e) => setTopMargin(Number(e.target.value))}
          />
        </div>

        <div className="range-setting">
          <span>Нижнє поле</span>
          <strong>{bottomMargin} мм</strong>
          <input
            type="range"
            min="6"
            max="40"
            value={bottomMargin}
            onChange={(e) => setBottomMargin(Number(e.target.value))}
          />
        </div>
      </div>

      <div className="control-section" id="settings-content">
        <label>
          <AlignLeft size={16} /> ДОДАТИ ВМІСТ
        </label>

        <div className="insert-options">
          <button
            onClick={() =>
              setText((value) => `${value}${value ? "\n" : ""}Заголовок\n`)
            }
          >
            Заголовок
          </button>

          <button
            onClick={() =>
              setText(
                (value) =>
                  `${value}${value ? "\n" : ""}• Пункт списку\n• Наступний пункт`
              )
            }
          >
            Список
          </button>

          <button
            onClick={() =>
              setText(
                (value) =>
                  `${value}${value ? "\n" : ""}Поняття | Визначення\nТермін 1 | Пояснення\nТермін 2 | Пояснення`
              )
            }
          >
            Таблиця
          </button>

          <button
            onClick={() =>
              setText((value) => `${value}${value ? "\n" : ""}Формула: a² + b² = c²`)
            }
          >
            Формула
          </button>
        </div>
      </div>

      <div className="control-section" id="settings-ink">
        <label>
          <Palette size={16} />
          КОЛІР РУЧКИ
        </label>

        <div className="color-options">
          {["#1932aa", "#303030", "#315d50", "#784b69", "#8b5548"].map(
            (color) => (
              <button
                key={color}
                className={`color-option ${ink === color ? "selected" : ""}`}
                style={{ background: color }}
                onClick={() => setInk(color)}
                aria-label={`Колір ${color}`}
              />
            )
          )}

          <label className="custom-color-option" title="Власний колір чорнила">
            <input
              type="color"
              value={ink}
              onChange={(e) => setInk(e.target.value)}
              aria-label="Власний колір чорнила"
            />
            <span>+</span>
          </label>
        </div>
      </div>

      <div className="control-section">
        <label>
          <AlignLeft size={16} />
          ТЕКСТ КОНСПЕКТУ
        </label>

        <textarea
          className="text-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"Встав сюди навчальний матеріал або почни писати...\n\nМожеш додавати заголовки, визначення та списки."}
        />

        <div className="text-stats">
          <span>{wordCount} слів</span>
          <span>{text.length} символів</span>
        </div>

        <button
          className="expand-note-button"
          type="button"
          onClick={fillCurrentPage}
          disabled={!text.trim() || aiLoading}
        >
          <Sparkles size={15} />
          {aiLoading ? "Заповнюю сторінку…" : "Заповнити сторінку за допомогою Ollama"}
        </button>

        {aiError && (
          <small className="expand-note-error">{aiError}</small>
        )}
      </div>
    </section>
  );
}

export default EditorSettings;
