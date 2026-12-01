
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  addGlyph,
  circleContour,
  createFont,
  exportFontAsync,
  glyphNameFor,
  strokeToOutline
} from "fontsketch";

const fontCharacters = Array.from(
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZабвгґдеєжзиіїйклмнопрстуфхцчшщьюяАБВГҐДЕЄЖЗИЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ0123456789.,!?;:-()'’"
);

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
      ctx.moveTo(
        stroke[0].x * canvas.width / 100,
        stroke[0].y * canvas.height / 120
      );

      for (const point of stroke.slice(1)) {
        ctx.lineTo(
          point.x * canvas.width / 100,
          point.y * canvas.height / 120
        );
      }

      if (stroke.length === 1) {
        ctx.lineTo(
          stroke[0].x * canvas.width / 100 + 1,
          stroke[0].y * canvas.height / 120 + 1
        );
      }

      ctx.stroke();
    }
  }, [strokes, strokeWidth]);

  function pointFromEvent(event) {
    const rect = canvasRef.current.getBoundingClientRect();

    return {
      x: Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(120, ((event.clientY - rect.top) / rect.height) * 120))
    };
  }

  function startStroke(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    currentStroke.current = [pointFromEvent(event)];

    const ctx = canvasRef.current.getContext("2d");
    const point = pointFromEvent(event);

    ctx.beginPath();
    ctx.moveTo(
      point.x * canvasRef.current.width / 100,
      point.y * canvasRef.current.height / 120
    );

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
    ctx.lineTo(
      point.x * canvasRef.current.width / 100,
      point.y * canvasRef.current.height / 120
    );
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

    setGlyphs((all) => {
      const next = { ...all };
      delete next[active];
      return next;
    });
  }

  function undoStroke() {
    const next = strokes.slice(0, -1);

    setStrokes(next);

    setGlyphs((all) =>
      next.length
        ? { ...all, [active]: next }
        : Object.fromEntries(
            Object.entries(all).filter(([key]) => key !== active)
          )
    );
  }

  function selectGlyph(character) {
    setActive(character);
    setStrokes(glyphs[character] || []);
  }

  async function buildFont() {
    setWorking(true);

    try {
      const cleanName = fontName.trim() || "Мій почерк";

      const font = createFont({
        family: cleanName,
        designer: "NoteCraft user",
        license: "User created"
      });

      let addedGlyphs = 0;

      for (const [character, characterStrokes] of Object.entries(glyphs)) {
        const contours = characterStrokes.flatMap((stroke) => {
          const points = stroke.map((point) => ({
            x: point.x * 9,
            y: (94 - point.y) * 9
          }));

          return points.length > 1
            ? strokeToOutline(points, strokeWidth, { smoothing: 0.5 })
            : points.length === 1
              ? [circleContour(points[0].x, points[0].y, strokeWidth / 2)]
              : [];
        });

        if (!contours.length) continue;

        addGlyph(font, {
          name: glyphNameFor(character),
          unicodes: [character.codePointAt(0)],
          advanceWidth: 900,
          contours
        });

        addedGlyphs += 1;
      }

      if (!addedGlyphs) {
        throw new Error("Спочатку намалюй хоча б одну літеру.");
      }

      const bytes = await exportFontAsync(font, {
        format: "ttf",
        hinting: "auto"
      });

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
        <button className="back-button" onClick={onBack}>
          <ArrowLeft size={17} />
          До редактора
        </button>

        <div>
          <span className="eyebrow">FONT PAINTER</span>
          <h1>Створи свій почерк</h1>
        </div>

        <span className="font-progress">
          {drawnCount} / {fontCharacters.length} літер
        </span>
      </header>

      <p className="font-creator-intro">
        Обери символ і намалюй його мишкою, стилусом або пальцем.
        Шрифт збирається на цьому пристрої.
      </p>

      <div className="font-creator-layout">
        <aside className="glyph-picker" aria-label="Алфавіт">
          {fontCharacters.map((character) => (
            <button
              key={character}
              className={
                active === character
                  ? "selected"
                  : glyphs[character]?.length
                    ? "drawn"
                    : ""
              }
              onClick={() => selectGlyph(character)}
            >
              {character}
            </button>
          ))}
        </aside>

        <div className="glyph-workbench">
          <div className="glyph-toolbar">
            <span>
              Малюємо: <strong>{active}</strong>
            </span>

            <label>
              Товщина
              <input
                type="range"
                min="24"
                max="110"
                value={strokeWidth}
                onChange={(event) => setStrokeWidth(Number(event.target.value))}
              />
            </label>
          </div>

          <div className="glyph-canvas-wrap">
            <span className="glyph-guide glyph-cap">Висота великої</span>

            <canvas
              ref={canvasRef}
              width="700"
              height="840"
              onPointerDown={startStroke}
              onPointerMove={moveStroke}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              aria-label={`Полотно малювання літери ${active}`}
            />

            <span className="glyph-guide glyph-base">Базова лінія</span>
          </div>

          <div className="glyph-actions">
            <button onClick={undoStroke} disabled={!strokes.length}>
              Скасувати риску
            </button>
            <button onClick={clearGlyph}>Очистити</button>
          </div>

          <div className="font-build-row">
            <input
              value={fontName}
              onChange={(event) => setFontName(event.target.value)}
              aria-label="Назва шрифту"
              placeholder="Назва шрифту"
            />

            <button
              className="export-button"
              onClick={buildFont}
              disabled={working || drawnCount === 0}
            >
              {working ? "Створюю…" : "Завантажити TTF і застосувати"}
            </button>
          </div>

          <small className="control-hint">
            Намалюй потрібні літери. Недомальовані символи в документі
            відобразяться звичайним шрифтом.
          </small>
        </div>
      </div>
    </section>
  );
}

export default FontCreator;
