
import { ChevronLeft, ChevronRight } from "lucide-react";

function NotePreview({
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
}) {
  return (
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
                backgroundSize: background
                  ? undefined
                  : paperPattern === "lined"
                    ? `100% ${pageLineHeight}px`
                    : paperPattern === "grid"
                      ? `${pageLineHeight}px ${pageLineHeight}px`
                      : undefined,
                backgroundPosition: background
                  ? undefined
                  : `0 ${topMargin * previewScale + (pageHeadingLines + 0.75) * pageLineHeight}px`,
                backgroundImage: background
                  ? undefined
                  : paperPattern === "lined"
                    ? `repeating-linear-gradient(to bottom, transparent 0px, transparent ${pageLineHeight - 1}px, #a9d6ee ${pageLineHeight}px)`
                    : undefined,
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
              {!background && (
                <div
                  className="paper-margin"
                  style={{
                    left: marginOnLeft ? `${12 * previewScale}px` : "auto",
                    right: marginOnLeft ? "auto" : `${12 * previewScale}px`,
                  }}
                ></div>
              )}

              <div className="paper-content">
                {index === 0 ? (
                  <h2
                    style={{
                      fontFamily: selectedFamily,
                      color: ink,
                      fontSize: `${fontSize + 3}px`,
                      lineHeight: `${pageLineHeight}px`,
                      marginBottom: 0,
                    }}
                  >
                    {title || "Мій конспект"}
                  </h2>
                ) : null}

                <div
                  className={`handwriting-text ${background ? "photo-paper-text" : ""}`}
                  style={{
                    fontFamily: selectedFamily,
                    color: ink,
                    fontSize: `${fontSize}px`,
                    lineHeight: `${pageLineHeight}px`,
                  }}
                >
                  {text ? (
                    pageLines.map((line, lineIndex) => (
                      <div
                        className={`handwriting-line ${index === pages.length - 1 && lineIndex === pageLines.length - 1 ? "last-line" : ""}`}
                        key={`${index}-${lineIndex}`}
                      >
                        {line.trim().split(/\s+/).filter(Boolean).map((word, wordIndex, words) => (
                          <span
                            key={`${word}-${wordIndex}`}
                            style={{
                              marginRight:
                                wordIndex < words.length - 1 &&
                                !(index === pages.length - 1 && lineIndex === pageLines.length - 1)
                                  ? `${lineWordGap(line, selectedFamily, fontSize, writingWidth)}px`
                                  : 0,
                            }}
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    ))
                  ) : (
                    "Тут з'являтиметься твій текст..."
                  )}
                </div>
              </div>

              <div className="paper-page-number">{index + 1}</div>
            </div>
          );
        })}
      </div>

      <div className="preview-footer">
        <span>
          {font === "custom" ? customFont : font} · {paperPattern} · {paperSize}
        </span>

        <div className="page-export-controls">
          <button
            aria-label="Попередня сторінка PNG"
            disabled={shownPage === 0}
            onClick={() => setPreviewPage(Math.max(0, shownPage - 1))}
          >
            <ChevronLeft size={16} />
          </button>

          <span>
            PNG: {shownPage + 1} / {pageCount}
          </span>

          <button
            aria-label="Наступна сторінка PNG"
            disabled={shownPage >= pageCount - 1}
            onClick={() => setPreviewPage(Math.min(pageCount - 1, shownPage + 1))}
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <span>
          {pageCount} {pageCount === 1 ? "сторінка" : pageCount < 5 ? "сторінки" : "сторінок"}
        </span>
      </div>
    </section>
  );
}

function lineHeightForPage(lineCount, headingCount, availableHeight, preferredHeight, hasText) {
  if (!hasText) return preferredHeight;

  const rows = Math.max(1, lineCount + headingCount);
  return Math.max(preferredHeight, availableHeight / rows);
}

export default NotePreview;
