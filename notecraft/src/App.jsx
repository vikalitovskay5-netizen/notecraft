
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, FileText, PenTool, Palette, FolderOpen,
  Settings, Plus, Search, Bell, ArrowUpRight, Clock3,
  Sparkles, ChevronRight, NotebookPen, ArrowLeft,
  Download, Type, AlignLeft, Upload, Image, ChevronLeft
} from "lucide-react";
import { addGlyph, circleContour, createFont, exportFontAsync, glyphNameFor, strokeToOutline } from "fontsketch";

import "./App.css";

const notes = [
  {
    title: "Історія України",
    subject: "Історія",
    date: "28 листопада 2026",
    color: "blue",
    pages: 5
  },
  {
    title: "Основи програмування",
    subject: "Програмування",
    date: "26 листопада 2026",
    color: "green",
    pages: 8
  },
  {
    title: "Об'єктно-орієнтоване програмування",
    subject: "C++",
    date: "24 листопада 2026",
    color: "pink",
    pages: 6
  }
];

const handwritingStyles = [
  { name: "Marck Script", label: "Як у зразку", family: "'Marck Script', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Pattaya", label: "Письмовий", family: "'Pattaya', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Bad Script", label: "Рукописний", family: "'Bad Script', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Caveat", label: "М'який", family: "'Caveat', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Neucha", label: "Шкільний", family: "'Neucha', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Pangolin", label: "Округлий", family: "'Pangolin', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Underdog", label: "Вільний", family: "'Underdog', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Lobster", label: "Виразний", family: "'Lobster', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Shantell Sans", label: "Живий почерк", family: "'Shantell Sans', 'Segoe Print', 'Comic Sans MS', cursive" },
  { name: "Comforter", label: "Каліграфічний", family: "'Comforter', 'Segoe Print', 'Comic Sans MS', cursive" }
];

const backgroundPresets = [
  { src: "", pattern: "lined", label: "Лінійка" },
  { src: "", pattern: "grid", label: "Клітинка" },
  { src: "", pattern: "dots", label: "Крапки" },
  { src: "", pattern: "plain", label: "Чистий" },
  { src: "", pattern: "college", label: "З полями" },
  { src: "", pattern: "wide-lined", label: "Широка лінійка" },
  { src: "", pattern: "cream", label: "Кремовий" },
  { src: "", pattern: "blue-paper", label: "Блакитний" },
  { src: "/backgrounds/page-photo-old-warm.jpg", pattern: "grid", label: "Тепла тетрадь" },
  { src: "/backgrounds/page-photo-old-white.jpg", pattern: "grid", label: "Світла тетрадь" },
  { src: "/backgrounds/page-photo-blue-grid.jpg", pattern: "grid", label: "Синя клітинка" },
  { src: "/backgrounds/page-photo-curved-grid.jpg", pattern: "grid", label: "Зошит із хвилею" },
  { src: "/backgrounds/page-photo-binder-grid.jpg", pattern: "grid", label: "Клітинка з отворами" },
  { src: "/backgrounds/page-photo-worksheet-grid.jpg", pattern: "grid", label: "Сірий зошит" },
  { src: "/backgrounds/page-photo-blue-margin-left.jpg", pattern: "grid", label: "Синій — поле зліва" },
  { src: "/backgrounds/page-photo-blue-margin-right.jpg", pattern: "grid", label: "Синій — поле справа" },
  { src: "/backgrounds/page-photo-warm-margin-left.jpg", pattern: "grid", label: "Теплий — поле зліва" },
  { src: "/backgrounds/page-photo-warm-margin-right.jpg", pattern: "grid", label: "Теплий — поле справа" },
  { src: "/backgrounds/page-photo-lined-margin-left.jpg", pattern: "lined", label: "Лінійка — поле зліва" },
  { src: "/backgrounds/page-photo-lined-margin-right.jpg", pattern: "lined", label: "Лінійка — поле справа" },
];

function photoMarginSide(background) {
  if (!background || background.startsWith("data:image/")) return null;
  if (background.includes("margin-left") || background.includes("margin-right")) {
    return background.endsWith("margin-left.jpg") ? "left" : "right";
  }
  if (background.includes("curved-grid")) return "left";
  if (background.includes("blue-grid.jpg") || background.includes("page-photo-old-warm")) return "right";
  return null;
}

function pageBackgroundFor(background, pageIndex) {
  const side = pageIndex % 2 === 0 ? "left" : "right";
  if (!background) return { source: "", side, flip: false };

  const counterpart = background.includes("margin-left")
    ? background.replace("margin-left", "margin-right")
    : background.includes("margin-right")
      ? background.replace("margin-right", "margin-left")
      : "";
  if (counterpart && backgroundPresets.some((preset) => preset.src === counterpart)) {
    const source = photoMarginSide(background) === side ? background : counterpart;
    return { source, side, flip: false };
  }

  const currentSide = photoMarginSide(background);
  return { source: background, side, flip: currentSide ? currentSide !== side : pageIndex % 2 === 1 };
}

const fontCharacters = Array.from(
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZабвгґдеєжзиіїйклмнопрстуфхцчшщьюяАБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ0123456789.,!?;:-()'’"
);

let handwritingMeasureContext = null;

function lineWordGap(line, fontFamily, fontSize, maxWidth) {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return 0;
  if (!handwritingMeasureContext) {
    handwritingMeasureContext = document.createElement("canvas").getContext("2d");
  }
  if (!handwritingMeasureContext) return 0;
  handwritingMeasureContext.font = `${fontSize}px ${fontFamily}`;
  const wordsWidth = words.reduce((sum, word) => sum + handwritingMeasureContext.measureText(word).width, 0);
  return Math.max(0, (maxWidth - wordsWidth) / (words.length - 1));
}

function FontCreator({ glyphs, setGlyphs, onBack, onApply }) {
  const [active, setActive] = useState("а");
  const [strokes, setStrokes] = useState(glyphs["а"] || []);
  const [strokeWidth, setStrokeWidth] = useState(65);
  const [fontName, setFontName] = useState("Мій почерк");
  const [working, setWorking] = useState(false);
  const canvasRef = useRef(null);
  const currentStroke = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const stroke of strokes) {
      if (!stroke.length) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x * canvas.width / 100, stroke[0].y * canvas.height / 120);
      for (const point of stroke.slice(1)) ctx.lineTo(point.x * canvas.width / 100, point.y * canvas.height / 120);
      if (stroke.length === 1) ctx.lineTo(stroke[0].x * canvas.width / 100 + 1, stroke[0].y * canvas.height / 120 + 1);
      ctx.stroke();
    }
  }, [strokes, strokeWidth]);

  function pointFromEvent(event) {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(120, ((event.clientY - rect.top) / rect.height) * 120)),
    };
  }

  function startStroke(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    currentStroke.current = [pointFromEvent(event)];
    const ctx = canvasRef.current.getContext("2d");
    const point = pointFromEvent(event);
    ctx.beginPath();
    ctx.moveTo(point.x * canvasRef.current.width / 100, point.y * canvasRef.current.height / 120);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }

  function moveStroke(event) {
    if (!currentStroke.current) return;
    const point = pointFromEvent(event);
    currentStroke.current.push(point);
    const ctx = canvasRef.current.getContext("2d");
    ctx.lineTo(point.x * canvasRef.current.width / 100, point.y * canvasRef.current.height / 120);
    ctx.stroke();
  }

  function finishStroke() {
    if (!currentStroke.current) return;
    const stroke = currentStroke.current;
    currentStroke.current = null;
    const next = [...strokes, stroke];
    setStrokes(next);
    setGlyphs((all) => ({ ...all, [active]: next }));
  }

  function clearGlyph() {
    setStrokes([]);
    setGlyphs((all) => { const next = { ...all }; delete next[active]; return next; });
  }

  function undoStroke() {
    const next = strokes.slice(0, -1);
    setStrokes(next);
    setGlyphs((all) => next.length ? { ...all, [active]: next } : Object.fromEntries(Object.entries(all).filter(([key]) => key !== active)));
  }

  function selectGlyph(character) {
    setActive(character);
    setStrokes(glyphs[character] || []);
  }

  async function buildFont() {
    setWorking(true);
    try {
      const cleanName = fontName.trim() || "Мій почерк";
      const font = createFont({ family: cleanName, designer: "NoteCraft user", license: "User created" });
      let addedGlyphs = 0;
      for (const [character, characterStrokes] of Object.entries(glyphs)) {
        const contours = characterStrokes.flatMap((stroke) => {
          const points = stroke.map((point) => ({ x: point.x * 9, y: (94 - point.y) * 9 }));
          return points.length > 1
            ? strokeToOutline(points, strokeWidth, { smoothing: 0.5 })
            : points.length === 1 ? [circleContour(points[0].x, points[0].y, strokeWidth / 2)] : [];
        });
        if (!contours.length) continue;
        addGlyph(font, {
          name: glyphNameFor(character),
          unicodes: [character.codePointAt(0)],
          advanceWidth: 900,
          contours,
        });
        addedGlyphs += 1;
      }
      if (!addedGlyphs) throw new Error("Спочатку намалюй хоча б одну літеру.");
      const bytes = await exportFontAsync(font, { format: "ttf", hinting: "auto" });
      const blob = new Blob([bytes], { type: "font/ttf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${cleanName.replace(/[^\p{L}\p{N}-]+/gu, "-")}.ttf`;
      link.click();
      const family = `NoteCraft-${Date.now()}`;
      const face = await new FontFace(family, `url(${url})`).load();
      document.fonts.add(face);
      onApply(family);
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (error) {
      window.alert(error.message || "Не вдалося зібрати шрифт.");
    } finally {
      setWorking(false);
    }
  }

  const drawnCount = Object.values(glyphs).filter((items) => items?.length).length;
  return (
    <section className="font-creator-page">
      <header className="font-creator-header">
        <button className="back-button" onClick={onBack}><ArrowLeft size={17} /> До редактора</button>
        <div><span className="eyebrow">FONT PAINTER</span><h1>Створи свій почерк</h1></div>
        <span className="font-progress">{drawnCount} / {fontCharacters.length} літер</span>
      </header>
      <p className="font-creator-intro">Обери символ і намалюй його мишкою, стилусом або пальцем. Шрифт збирається на цьому пристрої.</p>
      <div className="font-creator-layout">
        <aside className="glyph-picker" aria-label="Алфавіт">
          {fontCharacters.map((character) => (
            <button key={character} className={active === character ? "selected" : glyphs[character]?.length ? "drawn" : ""} onClick={() => selectGlyph(character)}>{character}</button>
          ))}
        </aside>
        <div className="glyph-workbench">
          <div className="glyph-toolbar"><span>Малюємо: <strong>{active}</strong></span><label>Товщина <input type="range" min="24" max="110" value={strokeWidth} onChange={(event) => setStrokeWidth(Number(event.target.value))} /></label></div>
          <div className="glyph-canvas-wrap">
            <span className="glyph-guide glyph-cap">Висота великої</span>
            <canvas ref={canvasRef} width="700" height="840" onPointerDown={startStroke} onPointerMove={moveStroke} onPointerUp={finishStroke} onPointerCancel={finishStroke} aria-label={`Полотно малювання літери ${active}`} />
            <span className="glyph-guide glyph-base">Базова лінія</span>
          </div>
          <div className="glyph-actions"><button onClick={undoStroke} disabled={!strokes.length}>Скасувати риску</button><button onClick={clearGlyph}>Очистити</button></div>
          <div className="font-build-row"><input value={fontName} onChange={(event) => setFontName(event.target.value)} aria-label="Назва шрифту" placeholder="Назва шрифту" /><button className="export-button" onClick={buildFont} disabled={working || drawnCount === 0}>{working ? "Створюю…" : "Завантажити TTF і застосувати"}</button></div>
          <small className="control-hint">Намалюй потрібні літери. Недомальовані символи в документі відобразяться звичайним шрифтом.</small>
        </div>
      </div>
    </section>
  );
}

function paginateText(content, fontFamily, fontSize, lineHeight, maxWidth, linesPerPage, headingLines, fontReady) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return [[content]];

  context.font = `${fontSize}px ${fontReady ? fontFamily : "cursive"}`;
  const pages = [];
  let lines = [];
  let capacity = Math.max(3, linesPerPage - headingLines);

  const pushLine = (line) => {
    lines.push(line);
    if (lines.length >= capacity) {
      pages.push(lines);
      lines = [];
      capacity = linesPerPage;
    }
  };

  const flowingText = content.replace(/\s*\n+\s*/g, " ").trim();
  let line = "";
  for (const word of flowingText.split(/\s+/).filter(Boolean)) {
    // Split exceptionally long words so they cannot overflow the paper.
    let remaining = word;
    while (remaining && context.measureText(remaining).width > maxWidth) {
      let splitAt = 1;
      while (splitAt < remaining.length && context.measureText(remaining.slice(0, splitAt + 1)).width <= maxWidth) splitAt += 1;
      const chunk = remaining.slice(0, splitAt);
      if (line) { pushLine(line); line = ""; }
      pushLine(chunk);
      remaining = remaining.slice(splitAt);
    }
    const next = line ? `${line} ${remaining}` : remaining;
    if (line && context.measureText(next).width > maxWidth) {
      pushLine(line);
      line = remaining;
    } else {
      line = next;
    }
  }
  if (line) pushLine(line);

  if (lines.length || pages.length === 0) pages.push(lines);
  return pages;
}

function lineHeightForPage(lineCount, headingCount, availableHeight, preferredHeight, hasText) {
  if (!hasText) return preferredHeight;
  const rows = Math.max(1, lineCount + headingCount);
  return Math.max(preferredHeight, availableHeight / rows);
}

function App() {
  const [savedDraft] = useState(() => {
    let draft = {};
    try { draft = JSON.parse(localStorage.getItem("notecraft-draft") || "{}"); }
    catch { /* Keep the empty fallback draft. */ }
    if (localStorage.getItem("notecraft-layout-version") !== "3") {
      draft = {
        ...draft,
        text: (draft.text || "").replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim(),
        font: "Marck Script", ink: "#1932aa", paperPattern: "lined", fontSize: 20, lineHeight: 22,
      };
      localStorage.setItem("notecraft-layout-version", "3");
    }
    return draft;
  });
  const [savedGlyphs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("notecraft-font-glyphs") || "{}"); }
    catch { return {}; }
  });
  const [page, setPage] = useState("home");
  const [theme, setTheme] = useState(savedDraft.theme || "light");
  const [glyphs, setGlyphs] = useState(savedGlyphs);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiProvider, setAiProvider] = useState(() => localStorage.getItem("notecraft-ai-provider") || "ollama");
  const [aiModel, setAiModel] = useState(() => localStorage.getItem("notecraft-ai-model") || "qwen2.5:1.5b");
  const [aiApiKey, setAiApiKey] = useState(() => sessionStorage.getItem("notecraft-ai-key") || "");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [text, setText] = useState((savedDraft.text || "").replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim());
  const [title, setTitle] = useState(savedDraft.title || "Мій новий конспект");
  const [font, setFont] = useState(handwritingStyles.some((style) => style.name === savedDraft.font) ? savedDraft.font : "Marck Script");
  const [ink, setInk] = useState(savedDraft.ink || "#1932aa");
  const [paperPattern, setPaperPattern] = useState(savedDraft.paperPattern === "grid" ? "lined" : savedDraft.paperPattern || "lined");
  const [paperSize, setPaperSize] = useState(savedDraft.paperSize || "A4");
  const [orientation, setOrientation] = useState(savedDraft.orientation || "portrait");
  const [fontSize, setFontSize] = useState(savedDraft.fontSize || 20);
  const [lineHeight, setLineHeight] = useState(savedDraft.lineHeight || 22);
  const [leftMargin, setLeftMargin] = useState(savedDraft.leftMargin ?? savedDraft.sideMargin ?? 14);
  const [rightMargin, setRightMargin] = useState(savedDraft.rightMargin ?? savedDraft.sideMargin ?? 14);
  const sideMargin = savedDraft.sideMargin ?? 14;
  const [topMargin, setTopMargin] = useState(savedDraft.topMargin ?? 17);
  const [bottomMargin, setBottomMargin] = useState(savedDraft.bottomMargin ?? savedDraft.topMargin ?? 17);
  const [background, setBackground] = useState(() => savedDraft.background === "uploaded"
    ? localStorage.getItem("notecraft-background-upload") || ""
    : savedDraft.background || "");
  const [customFont, setCustomFont] = useState("");
  const [fontMetricsRevision, setFontMetricsRevision] = useState(0);
  const [previewPage, setPreviewPage] = useState(0);

  useEffect(() => {
    localStorage.setItem("notecraft-draft", JSON.stringify({
      text, title, font, ink, paperPattern, paperSize, orientation,
      fontSize, lineHeight, leftMargin, rightMargin, topMargin, bottomMargin, theme,
      background: background.startsWith("/backgrounds/") ? background : background.startsWith("data:image/") ? "uploaded" : "",
    }));
  }, [text, title, font, ink, paperPattern, paperSize, orientation, fontSize, lineHeight, leftMargin, rightMargin, topMargin, bottomMargin, theme, background]);

  useEffect(() => {
    localStorage.setItem("notecraft-font-glyphs", JSON.stringify(glyphs));
  }, [glyphs]);

  function useCreatedFont(family) {
    setCustomFont(family);
    setFont("custom");
    setPage("editor");
  }

  function saveAiProvider(value) {
    const defaultModels = { ollama: "qwen2.5:1.5b", groq: "openai/gpt-oss-20b", openrouter: "meta-llama/llama-3.3-70b-instruct:free" };
    setAiProvider(value);
    localStorage.setItem("notecraft-ai-provider", value);
    setAiModel(defaultModels[value]);
    localStorage.setItem("notecraft-ai-model", defaultModels[value]);
  }

  function saveAiKey(value) {
    setAiApiKey(value);
    if (value) sessionStorage.setItem("notecraft-ai-key", value);
    else sessionStorage.removeItem("notecraft-ai-key");
  }

  async function askAi(messages) {
    if (aiProvider === "ollama") {
      const response = await fetch("/ollama-api/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: aiModel, stream: false, messages }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Ollama не ответила.");
      return result.message?.content?.trim();
    }
    if (!aiApiKey.trim()) throw new Error("Введи API-ключ выбранного сервиса.");
    const endpoint = aiProvider === "groq"
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://openrouter.ai/api/v1/chat/completions";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${aiApiKey.trim()}` },
      body: JSON.stringify({ model: aiModel, stream: false, max_tokens: 4096, messages }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message || `Ошибка AI-сервиса (${response.status}).`);
    return result.choices?.[0]?.message?.content?.trim();
  }

  async function generateNotes() {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setAiError("");
    try {
      const messages = [
            { role: "system", content: `Ти помічник для навчання. Пиши українською повний конспект приблизно на ${targetNoteWords} слів, орієнтовно ${Math.max(2, Math.ceil(targetNoteWords / Math.max(1, pageWordCapacity)))} щільно заповнених сторінок. Не відповідай коротким вступом: розкрий тему детально. Розбий матеріал на короткі підзаголовки й тези по суті. Пиши без порожніх рядків; не повторюй назву теми. Включи визначення, причини або принципи, наслідки, приклади та важливі деталі. Не вигадуй фактів; якщо тема неоднозначна, зазнач це.` },
            { role: "user", content: `Підготуй повний навчальний конспект на тему: ${aiTopic.trim()}` },
      ];
      const generated = await askAi(messages);
      if (!generated) throw new Error("Модель повернула порожню відповідь.");
      setTitle(`Конспект: ${aiTopic.trim()}`);
      setText(generated.replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim());
      setPage("editor");
      setShowAiDialog(false);
    } catch (error) {
      setAiError(error.message || (aiProvider === "ollama" ? `Перевір Ollama: ollama run ${aiModel}` : "Не вдалося під'єднатися до AI-сервісу."));
    } finally {
      setAiLoading(false);
    }
  }

  async function fillCurrentPage() {
    if (!text.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError("");
    try {
      const messages = [
            { role: "system", content: `Ти редагуєш навчальний конспект українською. Збережи всі наявні факти й формулювання, нічого не стискай і не видаляй. Розшир конспект до приблизно ${Math.ceil(pageWordCapacity * 1.2)} слів, щоб щільно заповнити сторінку від верхнього до нижнього поля. Додавай корисні пояснення, визначення, приклади та зв'язки між тезами; не повторюй одну думку різними словами. Розбий на читабельні абзаци без порожніх рядків; не повторюй заголовок. Не вигадуй фактів.` },
            { role: "user", content: `Тема: ${title}\nПоточний конспект:\n${text}` },
      ];
      const generated = await askAi(messages);
      if (!generated) throw new Error("Модель повернула порожню відповідь.");
      setText(generated.replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim());
    } catch (error) {
      setAiError(error.message || `Не вдалося під'єднатися до AI-сервісу ${aiProvider}.`);
    } finally {
      setAiLoading(false);
    }
  }

  const selectedStyle = handwritingStyles.find(
    (style) => style.name === font
  );

  const selectedFamily = font === "custom" && customFont
    ? `'${customFont}', 'Segoe Print', 'Comic Sans MS', cursive`
    : selectedStyle.family;

  useEffect(() => {
    let active = true;
    document.fonts.load(`${fontSize}px ${selectedFamily}`).then(() => {
      if (active) setFontMetricsRevision((revision) => revision + 1);
    }).catch(() => {});
    return () => { active = false; };
  }, [selectedFamily, fontSize]);

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  const paperDimensions = { A3: [297, 420], A4: [210, 297], A5: [148, 210], A6: [105, 148], Letter: [216, 279], Legal: [216, 356], Tabloid: [279, 432], Postcard: [102, 152] };
  const paperMm = paperDimensions[paperSize] || paperDimensions.A4;
  const printPaperSize = { Letter: "letter", Legal: "legal", Tabloid: "tabloid", Postcard: "102mm 152mm" }[paperSize] || paperSize;
  const sheetWidth = orientation === "landscape" ? paperMm[1] : paperMm[0];
  const sheetHeight = orientation === "landscape" ? paperMm[0] : paperMm[1];
  const printPageSize = paperSize === "Postcard"
    ? (orientation === "landscape" ? "152mm 102mm" : "102mm 152mm")
    : `${printPaperSize} ${orientation}`;
  const previewScale = Math.min(440, sheetWidth * 2.1) / sheetWidth;
  const printScale = (96 / 25.4) / previewScale;
  const extraRightMargin = background ? 15 : 12;
  const writingWidth = Math.max(140, (sheetWidth - leftMargin - rightMargin - extraRightMargin) * previewScale);
  const linesPerPage = Math.max(6, Math.floor(((sheetHeight - topMargin - bottomMargin) * previewScale) / lineHeight));
  const headingLines = useMemo(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return 1;
    context.font = `600 ${fontSize + 3}px ${fontMetricsRevision > 0 ? selectedFamily : "cursive"}`;
    const maxWidth = writingWidth;
    const words = (title || "Мій конспект").split(/\s+/);
    let rows = 1;
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > maxWidth) {
        rows += 1;
        line = word;
      } else line = candidate;
    }
    return rows;
  }, [title, selectedFamily, fontSize, writingWidth, fontMetricsRevision]);
  const pageWordCapacity = Math.max(50, Math.round((linesPerPage - headingLines) * writingWidth / (fontSize * 2.65)));
  const targetNoteWords = Math.min(900, Math.max(420, Math.round(pageWordCapacity * 2.8)));
  const pages = useMemo(
    () => paginateText(text, selectedFamily, fontSize, lineHeight, writingWidth, linesPerPage, headingLines, fontMetricsRevision > 0),
    [text, selectedFamily, fontSize, lineHeight, writingWidth, linesPerPage, headingLines, fontMetricsRevision]
  );
  const pageCount = pages.length;
  const shownPage = Math.min(previewPage, pageCount - 1);
  const shownPageLineHeight = lineHeightForPage(
    pages[shownPage]?.length || 0,
    shownPage === 0 ? headingLines : 0,
    (sheetHeight - topMargin - bottomMargin) * previewScale,
    lineHeight,
    Boolean(text.trim())
  );

  function uploadFont(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const family = `NoteCraft-${file.name.replace(/[^a-z0-9]/gi, "")}`;
    const url = URL.createObjectURL(file);
    try {
      const face = new FontFace(family, `url(${url})`);
      face.load().then((loadedFace) => {
        document.fonts.add(loadedFace);
        URL.revokeObjectURL(url);
        setCustomFont(family);
        setFont("custom");
      }).catch(() => {
        URL.revokeObjectURL(url);
        window.alert("Не вдалося завантажити цей шрифт. Спробуй файл TTF, OTF або WOFF.");
      });
    } catch {
      URL.revokeObjectURL(url);
      window.alert("Цей файл не вдалося відкрити як шрифт.");
    }
  }

  function uploadBackground(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const sourceUrl = URL.createObjectURL(file);
    const image = new window.Image();
    event.currentTarget.value = "";
    image.onload = () => {
      const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(sourceUrl);
        window.alert("Не вдалося підготувати це зображення.");
        return;
      }
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const optimized = canvas.toDataURL("image/jpeg", 0.88);
      URL.revokeObjectURL(sourceUrl);
      try {
        localStorage.setItem("notecraft-background-upload", optimized);
        if (background.startsWith("blob:")) URL.revokeObjectURL(background);
        setBackground(optimized);
      } catch {
        window.alert("Зображення завелике для збереження. Спробуй менше фото.");
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl);
      window.alert("Не вдалося відкрити це зображення.");
    };
    image.src = sourceUrl;
  }

  async function exportPng() {
    await document.fonts.ready;
    const canvas = document.createElement("canvas");
    const landscape = orientation === "landscape";
    const dimensions = paperDimensions[paperSize] || paperDimensions.A4;
    const [pageW, pageH] = landscape ? [dimensions[1], dimensions[0]] : dimensions;
    const scale = 5.9;
    const pageScale = scale / previewScale;
    canvas.width = Math.round(pageW * scale);
    canvas.height = Math.round(pageH * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const sourceLines = pages[shownPage] || [];
    const pageLineHeight = lineHeightForPage(
      sourceLines.length,
      shownPage === 0 ? headingLines : 0,
      (pageH - topMargin - bottomMargin) * previewScale,
      lineHeight,
      Boolean(text.trim())
    );
    const pageBackground = pageBackgroundFor(background, shownPage);
    const marginOnLeft = pageBackground.side === "left";
    const paddingLeftMm = leftMargin + (marginOnLeft ? 12 : 0);
    const paddingRightMm = rightMargin + (marginOnLeft ? 0 : background ? 15 : 12);
    const marginX = canvas.width * (paddingLeftMm / pageW);
    const marginTopPx = canvas.height * (topMargin / pageH);
    const rowGap = pageLineHeight * pageScale;
    const firstTextBaseline = marginTopPx + rowGap * (shownPage === 0 ? headingLines + 0.75 : 0.75);
    const maxContentWidth = (pageW - paddingLeftMm - paddingRightMm) * scale;

    if (background) {
      const image = new window.Image();
      image.src = pageBackground.source;
      await new Promise((resolve) => { image.onload = resolve; image.onerror = resolve; });
      if (image.complete && image.naturalWidth) {
        const ratio = Math.max(canvas.width / image.width, canvas.height / image.height);
        const w = image.width * ratio;
        const h = image.height * ratio;
        const x = (canvas.width - w) / 2;
        const y = (canvas.height - h) / 2;
        if (pageBackground.flip) {
          ctx.save();
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(image, x, y, w, h);
          ctx.restore();
        } else ctx.drawImage(image, x, y, w, h);
      }
    } else {
      const paperColors = { cream: "#fffaf0", "blue-paper": "#f5fbff" };
      ctx.fillStyle = paperColors[paperPattern] || "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const gap = pageLineHeight * pageScale;
      ctx.strokeStyle = paperPattern === "grid" ? "#dce5eb" : paperPattern === "blue-paper" ? "#b7d9ea" : paperPattern === "cream" ? "#eadfc8" : "#a9d6ee";
      ctx.lineWidth = 1;
      for (let y = firstTextBaseline; y < canvas.height; y += gap) {
        for (let x = 0; x < canvas.width; x += gap) {
          if (["lined", "college", "wide-lined", "cream", "blue-paper"].includes(paperPattern)) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
            break;
          }
          if (paperPattern === "grid") {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
          } else {
            ctx.fillStyle = "#cfd9df"; ctx.fillRect(x, y, 2, 2);
          }
        }
      }
    }

    const marginBottom = canvas.height * 0.08;
    if (!background) {
      ctx.strokeStyle = "#e6aab2"; ctx.lineWidth = 2;
      const marginPosition = marginOnLeft ? 12 : pageW - 12;
      ctx.beginPath(); ctx.moveTo(canvas.width * (marginPosition / pageW), 0); ctx.lineTo(canvas.width * (marginPosition / pageW), canvas.height); ctx.stroke();
    }
    ctx.fillStyle = ink;
    if (shownPage === 0) {
      ctx.font = `600 ${Math.round((fontSize + 3) * pageScale)}px ${selectedFamily}`;
      let headingLine = "";
      let headingY = marginTopPx + rowGap * 0.75;
      for (const word of (title || "Мій конспект").split(/\s+/)) {
        const candidate = headingLine ? `${headingLine} ${word}` : word;
        if (headingLine && ctx.measureText(candidate).width > maxContentWidth) {
          ctx.fillText(headingLine, marginX, headingY);
          headingY += rowGap;
          headingLine = word;
        } else headingLine = candidate;
      }
      if (headingLine) ctx.fillText(headingLine, marginX, headingY);
    }
    ctx.font = `${Math.round(fontSize * pageScale)}px ${selectedFamily}`;
    let y = firstTextBaseline;
    const maxWidth = maxContentWidth;
    for (let lineIndex = 0; lineIndex < sourceLines.length; lineIndex += 1) {
      const sourceLine = sourceLines[lineIndex];
      if (sourceLine) {
        const words = sourceLine.trim().split(/\s+/).filter(Boolean);
        const isFinalLine = lineIndex === sourceLines.length - 1;
        const gap = isFinalLine || words.length < 2 ? 0 : lineWordGap(sourceLine, selectedFamily, Math.round(fontSize * pageScale), maxWidth);
        let x = marginX;
        for (const word of words) {
          ctx.fillText(word, x, y);
          x += ctx.measureText(word).width + gap;
        }
      }
      y += rowGap;
    }
    ctx.fillStyle = "#9ca9a1";
    ctx.font = `${Math.round(10 * pageScale)}px sans-serif`;
    ctx.fillText(String(shownPage + 1), canvas.width - marginX * 0.65, canvas.height - marginBottom * 0.3);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${(title || "notecraft").replace(/[\\/:*?"<>|]/g, "-")}-page-${shownPage + 1}.png`;
      link.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  function openEditor() {
    setPage("editor");
  }

  function goHome() {
    setPage("home");
  }

  function downloadText() {
    const blob = new Blob([`${title}\n\n${text}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(title || "notecraft").replace(/[\\/:*?"<>|]/g, "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={`app theme-${theme}`}>
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <NotebookPen size={23} />
          </div>
          <span>note<span className="logo-light">craft</span></span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          <button
            className={`nav-item ${page === "home" ? "active" : ""}`}
            onClick={goHome}
          >
            <BookOpen size={19} />
            <span>Головна</span>
          </button>

          <button className="nav-item" onClick={goHome}>
            <FileText size={19} />
            <span>Мої конспекти</span>
          </button>

          <button className={`nav-item ${page === "font" ? "active" : ""}`} onClick={() => setPage("font")}>
            <PenTool size={19} />
            <span>Мої почерки</span>
          </button>

          <button className="nav-item" onClick={openEditor}>
            <Palette size={19} />
            <span>Оформлення</span>
          </button>

          <button className="nav-item" onClick={openEditor}>
            <FolderOpen size={19} />
            <span>Мої файли</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={19} />
            <span>Налаштування</span>
          </button>

          <div className="user-card">
            <div className="avatar">V</div>
            <div className="user-info">
              <strong>Мій простір</strong>
              <span>Особистий акаунт</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Мій простір <ChevronRight size={15} />
            {page === "home" ? "Головна" : "Редактор"}
          </div>

          <div className="topbar-actions">
            <select className="theme-select" value={theme} onChange={(event) => setTheme(event.target.value)} aria-label="Тема NoteCraft">
              <option value="light">Світла тема</option>
              <option value="dark">Темна тема</option>
              <option value="lavender">Лавандова тема</option>
            </select>
            <button className="icon-button">
              <Search size={19} />
            </button>
            <button className="icon-button">
              <Bell size={19} />
            </button>
          </div>
        </header>

        {page === "home" ? (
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

                <button className="create-card" onClick={() => { setAiError(""); setShowAiDialog(true); }}>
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
              <div className="ai-modal-backdrop" onClick={() => setShowAiDialog(false)}>
                <section className="ai-modal" onClick={(event) => event.stopPropagation()}>
                  <button className="ai-modal-close" onClick={() => setShowAiDialog(false)} aria-label="Закрити">×</button>
                  <span className="eyebrow">AI NOTE MAKER</span>
                  <h2>Конспект за темою</h2>
                  <p>Модель створить чернетку, яку можна відредагувати та оформити в редакторі.</p>
                  <label htmlFor="ai-topic">Тема</label>
                  <textarea id="ai-topic" value={aiTopic} onChange={(event) => setAiTopic(event.target.value)} placeholder="Наприклад: фотосинтез, закони Ньютона, Київська Русь…" />
                  <label htmlFor="ai-provider">AI-сервис</label>
                  <select id="ai-provider" value={aiProvider} onChange={(event) => saveAiProvider(event.target.value)}>
                    <option value="ollama">Ollama на компьютере · без ключа</option>
                    <option value="groq">Groq API · быстрый бесплатный тариф</option>
                    <option value="openrouter">OpenRouter API · модели :free</option>
                  </select>
                  <label htmlFor="ai-model">{aiProvider === "ollama" ? "Локальная модель" : "ID модели"}</label>
                  {aiProvider === "ollama" ? (
                    <select id="ai-model" value={aiModel} onChange={(event) => { setAiModel(event.target.value); localStorage.setItem("notecraft-ai-model", event.target.value); }}>
                      <option value="qwen2.5:0.5b">Qwen 2.5 · 0.5B (398 MB)</option>
                      <option value="qwen2.5:1.5b">Qwen 2.5 · 1.5B (986 MB)</option>
                      <option value="qwen2.5:7b">Qwen 2.5 · 7B (4.7 GB)</option>
                    </select>
                  ) : (
                    <input id="ai-model" value={aiModel} onChange={(event) => { setAiModel(event.target.value); localStorage.setItem("notecraft-ai-model", event.target.value); }} placeholder="ID модели сервиса" />
                  )}
                  {aiProvider === "ollama" ? <small>Нужна <a href="https://ollama.com/download" target="_blank" rel="noreferrer">Ollama</a>. Модель должна быть загружена на этот компьютер.</small> : <>
                    <label htmlFor="ai-api-key">API-ключ</label>
                    <input id="ai-api-key" type="password" autoComplete="off" value={aiApiKey} onChange={(event) => saveAiKey(event.target.value)} placeholder="Вставь ключ от провайдера" />
                    <small>Ключ хранится только в текущей сессии браузера. Текст отправляется выбранному AI-сервису. {aiProvider === "groq" ? <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer">Получить ключ Groq</a> : <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">Получить ключ OpenRouter</a>}</small>
                  </>}
                  {aiError && <p className="ai-error">{aiError}</p>}
                  <button className="export-button ai-generate-button" onClick={generateNotes} disabled={aiLoading || !aiTopic.trim()}>{aiLoading ? "Створюю конспект…" : "Згенерувати конспект"}</button>
                </section>
              </div>
            )}

            <footer className="footer">
              <span>NOTECRAFT © 2026</span>
              <span>З думкою про кожну сторінку ♡</span>
            </footer>
          </div>
        ) : page === "font" ? (
          <FontCreator glyphs={glyphs} setGlyphs={setGlyphs} onBack={openEditor} onApply={useCreatedFont} />
        ) : (
          <div className="editor-page">
            <style>{`@page { size: ${printPageSize}; margin: 0; } @media print { html, body, #root, .app, .main-content, .editor-page, .editor-layout, .preview-section, .notebook-stage { width: ${sheetWidth}mm !important; } .notebook-paper { width: ${sheetWidth}mm !important; height: ${sheetHeight}mm !important; min-height: ${sheetHeight}mm !important; padding: ${topMargin}mm ${sideMargin + 12}mm ${topMargin}mm ${sideMargin}mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } .notebook-paper.paper-margin-left { padding-right: ${sideMargin}mm !important; padding-left: ${sideMargin + 12}mm !important; } .paper-margin { left: auto !important; right: 12mm !important; } .paper-margin-left .paper-margin { left: 12mm !important; right: auto !important; } .handwriting-text { font-size: ${fontSize * printScale}px !important; line-height: var(--print-line-height) !important; } .paper-content h2 { font-size: ${(fontSize + 3) * printScale}px !important; line-height: var(--print-line-height) !important; } .paper-lined { background-size: 100% var(--print-line-height) !important; background-position: 0 calc(${topMargin}mm + var(--print-line-offset)) !important; } .paper-grid { background-size: var(--print-line-height) var(--print-line-height) !important; background-position: 0 calc(${topMargin}mm + var(--print-line-offset)) !important; } .paper-dots { background-size: ${lineHeight * 1.1 * printScale}px ${lineHeight * 1.1 * printScale}px !important; } }`}</style>
            <style>{`@media print { .notebook-paper { padding: var(--paper-padding-top) var(--paper-padding-right) var(--paper-padding-bottom) var(--paper-padding-left) !important; } .notebook-paper.paper-margin-left { padding: var(--paper-padding-top) var(--paper-padding-right) var(--paper-padding-bottom) var(--paper-padding-left) !important; } .paper-college, .paper-wide-lined, .paper-cream, .paper-blue-paper { background-size: 100% var(--print-line-height) !important; background-position: 0 calc(${topMargin}mm + var(--print-line-offset)) !important; } }`}</style>
            <style>{`@page { size: ${printPaperSize} ${orientation}; margin: 0; }`}</style>
            <div className="editor-heading">
              <button className="back-button" onClick={goHome}>
                <ArrowLeft size={17} />
                На головну
              </button>

              <div className="editor-title">
                <span className="eyebrow">NOTECRAFT EDITOR</span>
                <h1>Твій новий конспект</h1>
                <p>Створи сторінку, якою захочеться милуватися.</p>
              </div>

              <div className="export-actions">
                <button className="text-export-button" onClick={downloadText}>
                  <Download size={16} /> TXT
                </button>
                <button className="export-button" onClick={() => window.print()}>
                  <Download size={17} />
                  Зберегти PDF
                </button>
                <button className="text-export-button" onClick={exportPng}>
                  <Image size={16} /> PNG
                </button>
              </div>
            </div>

            <div className="editor-layout">
              <section className="editor-controls">
                <nav className="editor-settings-nav" aria-label="Розділи налаштувань">
                  {[['settings-basic', 'Основне'], ['settings-font', 'Почерк'], ['settings-paper', 'Фон'], ['settings-layout', 'Поля'], ['settings-content', 'Вміст'], ['settings-ink', 'Колір']].map(([target, label]) => (
                    <button key={target} type="button" onClick={() => document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" })}>{label}</button>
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
                    <input type="file" accept=".ttf,.otf,.woff,.woff2,font/*" onChange={uploadFont} />
                  </label>
                  <small className="control-hint">Підтримуються TTF, OTF і WOFF.</small>
                </div>

                <div className="control-section" id="settings-paper">
                  <label><Image size={16} /> ПАПІР І ФОРМАТ</label>
                  <div className="background-options" aria-label="Готові фони паперу">
                    {backgroundPresets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        className={`background-option ${background === preset.src && paperPattern === preset.pattern ? "selected" : ""}`}
                        onClick={() => {
                          if (background.startsWith("blob:")) URL.revokeObjectURL(background);
                          localStorage.removeItem("notecraft-background-upload");
                          setBackground(preset.src);
                          setPaperPattern(preset.pattern);
                        }}
                        aria-pressed={background === preset.src && paperPattern === preset.pattern}
                      >
                        {preset.src ? <img src={preset.src} alt="" /> : <span className={`background-swatch paper-swatch-${preset.pattern}`}>Aa</span>}
                        <small>{preset.label}</small>
                      </button>
                    ))}
                  </div>
                  <div className="settings-grid">
                    <select value={paperPattern} onChange={(e) => setPaperPattern(e.target.value)} aria-label="Розмітка паперу">
                      <option value="lined">У лінійку</option>
                      <option value="grid">У клітинку</option>
                      <option value="dots">У крапку</option>
                      <option value="plain">Чистий аркуш</option>
                    </select>
                    <select value={paperSize} onChange={(e) => setPaperSize(e.target.value)} aria-label="Формат аркуша">
                      {Object.keys(paperDimensions).map((size) => <option key={size} value={size}>{size === "Postcard" ? "Листівка" : size}</option>)}
                    </select>
                    <select value={orientation} onChange={(e) => setOrientation(e.target.value)} aria-label="Орієнтація аркуша">
                      <option value="portrait">Книжкова</option>
                      <option value="landscape">Альбомна</option>
                    </select>
                  </div>
                  <label className="upload-control">
                    <Upload size={15} /> Завантажити власний фон
                    <input type="file" accept="image/*" onChange={uploadBackground} />
                  </label>
                  {background && !backgroundPresets.some((preset) => preset.src === background) && <button className="clear-background" onClick={() => { if (background.startsWith("blob:")) URL.revokeObjectURL(background); localStorage.removeItem("notecraft-background-upload"); setBackground(""); }}>Прибрати власний фон</button>}
                </div>

                <div className="control-section" id="settings-layout">
                  <label><Type size={16} /> РОЗМІР І ІНТЕРВАЛ</label>
                  <div className="range-setting">
                    <span>Розмір тексту</span><strong>{fontSize} px</strong>
                    <input type="range" min="14" max="32" value={fontSize} onChange={(e) => { const size = Number(e.target.value); setFontSize(size); setLineHeight((current) => Math.max(current, size + 2)); }} />
                  </div>
                  <div className="range-setting">
                    <span>Міжрядковий інтервал</span><strong>{Math.round(shownPageLineHeight)} px</strong>
                    <input type="range" min={fontSize + 2} max="50" value={Math.max(lineHeight, fontSize + 2)} onChange={(e) => setLineHeight(Number(e.target.value))} />
                    <small className="control-hint">На неповній сторінці рядки автоматично розподіляються донизу.</small>
                  </div>
                  <div className="range-setting">
                    <span>Ліве поле</span><strong>{leftMargin} мм</strong>
                    <input type="range" min="6" max="40" value={leftMargin} onChange={(e) => setLeftMargin(Number(e.target.value))} />
                  </div>
                  <div className="range-setting">
                    <span>Праве поле</span><strong>{rightMargin} мм</strong>
                    <input type="range" min="6" max="40" value={rightMargin} onChange={(e) => setRightMargin(Number(e.target.value))} />
                  </div>
                  <div className="range-setting">
                    <span>Верхнє поле</span><strong>{topMargin} мм</strong>
                    <input type="range" min="6" max="40" value={topMargin} onChange={(e) => setTopMargin(Number(e.target.value))} />
                  </div>
                  <div className="range-setting">
                    <span>Нижнє поле</span><strong>{bottomMargin} мм</strong>
                    <input type="range" min="6" max="40" value={bottomMargin} onChange={(e) => setBottomMargin(Number(e.target.value))} />
                  </div>
                </div>

                <div className="control-section" id="settings-content">
                  <label><AlignLeft size={16} /> ДОДАТИ ВМІСТ</label>
                  <div className="insert-options">
                    <button onClick={() => setText((value) => `${value}${value ? "\n" : ""}Заголовок\n`)}>Заголовок</button>
                    <button onClick={() => setText((value) => `${value}${value ? "\n" : ""}• Пункт списку\n• Наступний пункт`)}>Список</button>
                    <button onClick={() => setText((value) => `${value}${value ? "\n" : ""}Поняття | Визначення\nТермін 1 | Пояснення\nТермін 2 | Пояснення`)}>Таблиця</button>
                    <button onClick={() => setText((value) => `${value}${value ? "\n" : ""}Формула: a² + b² = c²`)}>Формула</button>
                  </div>
                </div>

                <div className="control-section" id="settings-ink">
                  <label>
                    <Palette size={16} />
                    КОЛІР РУЧКИ
                  </label>

                  <div className="color-options">
                    {["#1932aa", "#303030", "#315d50", "#784b69", "#8b5548"].map((color) => (
                      <button
                        key={color}
                        className={`color-option ${ink === color ? "selected" : ""}`}
                        style={{ background: color }}
                        onClick={() => setInk(color)}
                        aria-label={`Колір ${color}`}
                      />
                    ))}
                    <label className="custom-color-option" title="Власний колір чорнила">
                      <input type="color" value={ink} onChange={(e) => setInk(e.target.value)} aria-label="Власний колір чорнила" />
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
                  <button className="expand-note-button" type="button" onClick={fillCurrentPage} disabled={!text.trim() || aiLoading}>
                    <Sparkles size={15} /> {aiLoading ? "Заповнюю сторінку…" : "Заповнити сторінку за допомогою Ollama"}
                  </button>
                  {aiError && <small className="expand-note-error">{aiError}</small>}
                </div>
              </section>

              <section className="preview-section">
                <div className="preview-toolbar">
                  <div>
                    <span className="eyebrow">LIVE PREVIEW</span>
                    <h3>Попередній перегляд</h3>
                  </div>
                  <span className="preview-status">
                    <span></span> Оновлюється
                  </span>
                </div>

                <div className="notebook-stage">
                  {pages.map((pageLines, index) => {
                    const pageHeadingLines = index === 0 ? headingLines : 0;
                    const pageLineHeight = lineHeightForPage(
                      pageLines.length,
                      pageHeadingLines,
                      (sheetHeight - topMargin - bottomMargin) * previewScale,
                      lineHeight,
                      Boolean(text.trim())
                    );
                    const pageBackground = pageBackgroundFor(background, index);
                    const marginOnLeft = pageBackground.side === "left";
                    const paddingLeftMm = leftMargin + (marginOnLeft ? 12 : 0);
                    const paddingRightMm = rightMargin + (marginOnLeft ? 0 : background ? 15 : 12);
                    return (
                      <div
                        className={`notebook-paper paper-${paperPattern} paper-margin-${marginOnLeft ? "left" : "right"}${background ? ` photo-background${pageBackground.flip ? " photo-background-flipped" : ""}` : ""}`}
                        key={index}
                        style={{
                          aspectRatio: `${sheetWidth} / ${sheetHeight}`,
                          padding: `${topMargin * previewScale}px ${paddingRightMm * previewScale}px ${bottomMargin * previewScale}px ${paddingLeftMm * previewScale}px`,
                          backgroundSize: background ? undefined : paperPattern === "lined" ? `100% ${pageLineHeight}px` : paperPattern === "grid" ? `${pageLineHeight}px ${pageLineHeight}px` : undefined,
                          backgroundPosition: background ? undefined : `0 ${topMargin * previewScale + (pageHeadingLines + 0.75) * pageLineHeight}px`,
                          backgroundImage: background ? undefined : paperPattern === "lined" ? `repeating-linear-gradient(to bottom, transparent 0px, transparent ${pageLineHeight - 1}px, #a9d6ee ${pageLineHeight}px)` : undefined,
                          "--paper-photo": background ? `url("${pageBackground.source}")` : undefined,
                          "--paper-photo-flip": pageBackground.flip ? -1 : 1,
                          "--paper-rule": `${pageLineHeight}px`,
                          "--paper-padding-top": `${topMargin}mm`,
                          "--paper-padding-left": `${paddingLeftMm}mm`,
                          "--paper-padding-right": `${paddingRightMm}mm`,
                          "--paper-padding-bottom": `${bottomMargin}mm`,
                          "--print-line-offset": `${(pageHeadingLines + 0.75) * pageLineHeight * printScale}px`,
                          "--print-line-height": `${pageLineHeight * printScale}px`,
                        }}
                      >
                        {!background && <div className="paper-margin" style={{ left: marginOnLeft ? `${12 * previewScale}px` : "auto", right: marginOnLeft ? "auto" : `${12 * previewScale}px` }}></div>}

                        <div className="paper-content">
                          {index === 0 ? (
                            <h2 style={{ fontFamily: selectedFamily, color: ink, fontSize: `${fontSize + 3}px`, lineHeight: `${pageLineHeight}px`, marginBottom: 0 }}>
                              {title || "Мій конспект"}
                            </h2>
                          ) : null}

                          <div
                            className={`handwriting-text ${background ? "photo-paper-text" : ""}`}
                            style={{ fontFamily: selectedFamily, color: ink, fontSize: `${fontSize}px`, lineHeight: `${pageLineHeight}px` }}
                          >
                            {text ? pageLines.map((line, lineIndex) => (
                              <div
                                className={`handwriting-line ${index === pages.length - 1 && lineIndex === pageLines.length - 1 ? "last-line" : ""}`}
                                key={`${index}-${lineIndex}`}
                              >
                                {line.trim().split(/\s+/).filter(Boolean).map((word, wordIndex, words) => (
                                  <span key={`${word}-${wordIndex}`} style={{ marginRight: wordIndex < words.length - 1 && !(index === pages.length - 1 && lineIndex === pageLines.length - 1) ? `${lineWordGap(line, selectedFamily, fontSize, writingWidth)}px` : 0 }}>{word}</span>
                                ))}
                              </div>
                            )) : "Тут з'являтиметься твій текст..."}
                          </div>
                        </div>

                        <div className="paper-page-number">{index + 1}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="preview-footer">
                  <span>{font === "custom" ? customFont : font} · {paperPattern} · {paperSize}</span>
                  <div className="page-export-controls">
                    <button aria-label="Попередня сторінка PNG" disabled={shownPage === 0} onClick={() => setPreviewPage(Math.max(0, shownPage - 1))}><ChevronLeft size={16} /></button>
                    <span>PNG: {shownPage + 1} / {pageCount}</span>
                    <button aria-label="Наступна сторінка PNG" disabled={shownPage >= pageCount - 1} onClick={() => setPreviewPage(Math.min(pageCount - 1, shownPage + 1))}><ChevronRight size={16} /></button>
                  </div>
                  <span>
                    {pageCount} {pageCount === 1 ? "сторінка" : pageCount < 5 ? "сторінки" : "сторінок"}
                  </span>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
