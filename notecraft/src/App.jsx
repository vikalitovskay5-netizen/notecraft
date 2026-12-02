
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen, FileText, PenTool, Palette, FolderOpen,
  Settings, Search, Bell, ChevronRight, NotebookPen
} from "lucide-react";
import FontCreator from "./components/FontCreator";
import HomePage from "./components/HomePage";
import EditorPage from "./components/editor/EditorPage";
import { useNoteLibrary } from "./hooks/useNoteLibrary";
import { noteTemplates } from "./data/templates";

import "./App.css";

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

let handwritingMeasureContext = null;


function lineWordGap(line, fontFamily, fontSize, maxWidth) {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return 0;

  if (!handwritingMeasureContext) {
    handwritingMeasureContext = document.createElement("canvas").getContext("2d");
  }

  if (!handwritingMeasureContext) return fontSize * 0.3;

  handwritingMeasureContext.font = `${fontSize}px ${fontFamily}`;

  const wordsWidth = words.reduce(
    (sum, word) => sum + handwritingMeasureContext.measureText(word).width,
    0
  );

  const naturalGap = handwritingMeasureContext.measureText(" ").width;
  const availableGap = (maxWidth - wordsWidth) / (words.length - 1);
  return Math.max(naturalGap, availableGap);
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

  const paragraphs = content.replace(/\r/g, "").split("\n");
  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      if (lines.length) pushLine("");
      continue;
    }
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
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
  }

  if (lines.length || pages.length === 0) pages.push(lines);
  return pages;
}

function lineHeightForPage(lineCount, headingCount, availableHeight, preferredHeight, hasText) {
  if (!hasText) return preferredHeight;
  const rows = Math.max(1, lineCount + headingCount);
  return Math.max(preferredHeight, availableHeight / rows);
}

function App() {
  const { notes, ready: notesReady, saveNote, deleteNote } = useNoteLibrary();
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
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [saveStatus, setSaveStatus] = useState("Сохранено локально");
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
    if (!notesReady || notes.length || !(savedDraft.text || savedDraft.title)) return;
    const id = `legacy-${Date.now()}`;
    saveNote({ id, title: savedDraft.title || "Мій новий конспект", text: savedDraft.text || "", ...savedDraft });
  }, [notesReady, notes.length, savedDraft, saveNote]);

  useEffect(() => {
    if (activeNoteId) localStorage.setItem("notecraft-active-note", activeNoteId);
  }, [activeNoteId]);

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
      setActiveNoteId(`note-${globalThis.crypto?.randomUUID?.() || Date.now()}`);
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
  useEffect(() => {
    if (!notesReady || page !== "editor" || !activeNoteId) return undefined;
    const timer = window.setTimeout(async () => {
      setSaveStatus("Зберігаю…");
      const record = await saveNote({
        id: activeNoteId, title, text, font, ink, paperPattern, paperSize, orientation,
        fontSize, lineHeight, leftMargin, rightMargin, topMargin, bottomMargin,
        theme, background: background.startsWith("/backgrounds/") || background.startsWith("data:image/") ? background : "",
        customFont, pages: pageCount,
      });
      setSaveStatus(record ? "Збережено" : "Не вдалося зберегти");
    }, 650);
    return () => window.clearTimeout(timer);
  }, [notesReady, page, activeNoteId, title, text, font, ink, paperPattern, paperSize, orientation, fontSize, lineHeight, leftMargin, rightMargin, topMargin, bottomMargin, theme, background, customFont, pageCount, saveNote]);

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

  function createNote() {
    setActiveNoteId(`note-${globalThis.crypto?.randomUUID?.() || Date.now()}`);
    setTitle("Мій новий конспект");
    setText("");
    setFont("Marck Script");
    setInk("#1932aa");
    setPreviewPage(0);
    setPage("editor");
  }

  function openTemplate(templateId) {
    const template = noteTemplates.find((item) => item.id === templateId);
    if (!template) return createNote();
    setActiveNoteId(`note-${globalThis.crypto?.randomUUID?.() || Date.now()}`);
    setTitle(template.title);
    setText(template.text);
    setPreviewPage(0);
    setPage("editor");
  }

  function openNote(note) {
    saveNote({ ...note, lastOpenedAt: Date.now() });
    setActiveNoteId(note.id);
    setTitle(note.title || "Мій конспект");
    setText(note.text || "");
    setFont(note.font || "Marck Script");
    setInk(note.ink || "#1932aa");
    setPaperPattern(note.paperPattern || "lined");
    setPaperSize(note.paperSize || "A4");
    setOrientation(note.orientation || "portrait");
    setFontSize(note.fontSize || 20);
    setLineHeight(note.lineHeight || 22);
    setLeftMargin(note.leftMargin ?? 14);
    setRightMargin(note.rightMargin ?? 14);
    setTopMargin(note.topMargin ?? 17);
    setBottomMargin(note.bottomMargin ?? 17);
    setTheme(note.theme || "light");
    setBackground(note.background || "");
    setCustomFont(note.customFont || "");
    setPreviewPage(0);
    setPage("editor");
  }

  function duplicateNote(note) {
    const id = `note-${globalThis.crypto?.randomUUID?.() || Date.now()}`;
    saveNote({ ...note, id, title: `${note.title || "Мій конспект"} — копія`, createdAt: Date.now() });
  }

  function renameNote(note) {
    const nextTitle = window.prompt("Нова назва конспекту", note.title || "Мій конспект");
    if (nextTitle?.trim()) saveNote({ ...note, title: nextTitle.trim() });
  }

  function downloadNote(note) {
    const blob = new Blob([`${note.title || "Мій конспект"}\n\n${note.text || ""}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(note.title || "notecraft").replace(/[\\/:*?"<>|]/g, "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importDocument(file) {
    if (!file) return;
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (!(["txt", "md", "html", "htm"].includes(extension))) {
      window.alert("Поки доступний імпорт TXT, MD та HTML. Для PDF і DOCX потрібен окремий модуль обробки.");
      return;
    }
    try {
      let content = await file.text();
      if (["html", "htm"].includes(extension)) {
        const documentContent = new DOMParser().parseFromString(content, "text/html");
        content = documentContent.body.innerText || documentContent.body.textContent || "";
      }
      const cleanTitle = file.name.replace(/\.[^.]+$/, "");
      setActiveNoteId(`note-${globalThis.crypto?.randomUUID?.() || Date.now()}`);
      setTitle(cleanTitle || "Імпортований конспект");
      setText(content.trim());
      setPreviewPage(0);
      setPage("editor");
    } catch {
      window.alert("Не вдалося прочитати файл. Спробуй зберегти його як TXT або MD і імпортувати ще раз.");
    }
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

    const headerProps = {
    goHome,
    downloadText,
    exportPng,
    saveStatus,
    title,
  };

  const settingsProps = {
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
  };

  const previewProps = {
    pages,
    headingLines,
    sheetHeight,
    topMargin,
    bottomMargin,
    previewScale,
    lineHeight,
    text,
    background,
    pageBackgroundFor,
    leftMargin,
    rightMargin,
    paperPattern,
    sheetWidth,
    printScale,
    selectedFamily,
    ink,
    fontSize,
    title,
    lineWordGap,
    writingWidth,
    font,
    customFont,
    paperSize,
    shownPage,
    setPreviewPage,
    pageCount,
  };

  const printProps = {
    printPageSize,
    printPaperSize,
    sheetWidth,
    sheetHeight,
    topMargin,
    bottomMargin,
    sideMargin,
    fontSize,
    printScale,
    lineHeight,
    orientation,
  };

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
  <HomePage
    notes={notes}
    openEditor={createNote}
    openNote={openNote}
    deleteNote={deleteNote}
    saveNote={saveNote}
    duplicateNote={duplicateNote}
    renameNote={renameNote}
    downloadNote={downloadNote}
    importDocument={importDocument}
    openTemplate={openTemplate}
    showAiDialog={showAiDialog}
    setShowAiDialog={setShowAiDialog}
    aiTopic={aiTopic}
    setAiTopic={setAiTopic}
    aiProvider={aiProvider}
    saveAiProvider={saveAiProvider}
    aiModel={aiModel}
    setAiModel={setAiModel}
    aiApiKey={aiApiKey}
    saveAiKey={saveAiKey}
    aiError={aiError}
    setAiError={setAiError}
    aiLoading={aiLoading}
    generateNotes={generateNotes}
    />
       ) : page === "font" ? (
  <FontCreator
    glyphs={glyphs}
    setGlyphs={setGlyphs}
    onBack={openEditor}
    onApply={useCreatedFont}
  />
) : (
  <EditorPage
    headerProps={headerProps}
    settingsProps={settingsProps}
    previewProps={previewProps}
    printProps={printProps}
  />
)}
                            
      </main>
    </div>
  );
}

export default App;
