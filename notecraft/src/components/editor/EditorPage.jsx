
import EditorHeader from "./EditorHeader";
import EditorSettings from "./EditorSettings";
import NotePreview from "./NotePreview";

function EditorPage({
  headerProps,
  settingsProps,
  previewProps,
  printProps,
}) {
  const {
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
  } = printProps;

  return (
    <div className="editor-page">
      <style>{`@page { size: ${printPageSize}; margin: 0; } @media print { html, body, #root, .app, .main-content, .editor-page, .editor-layout, .preview-section, .notebook-stage { width: ${sheetWidth}mm !important; } .notebook-paper { width: ${sheetWidth}mm !important; height: ${sheetHeight}mm !important; min-height: ${sheetHeight}mm !important; padding: ${topMargin}mm ${sideMargin + 12}mm ${topMargin}mm ${sideMargin}mm !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } .notebook-paper.paper-margin-left { padding-right: ${sideMargin}mm !important; padding-left: ${sideMargin + 12}mm !important; } .paper-margin { left: auto !important; right: 12mm !important; } .paper-margin-left .paper-margin { left: 12mm !important; right: auto !important; } .handwriting-text { font-size: ${fontSize * printScale}px !important; line-height: var(--print-line-height) !important; } .paper-content h2 { font-size: ${(fontSize + 3) * printScale}px !important; line-height: var(--print-line-height) !important; } .paper-lined { background-size: 100% var(--print-line-height) !important; background-position: 0 calc(${topMargin}mm + var(--print-line-offset)) !important; } .paper-grid { background-size: var(--print-line-height) var(--print-line-height) !important; background-position: 0 calc(${topMargin}mm + var(--print-line-offset)) !important; } .paper-dots { background-size: ${lineHeight * 1.1 * printScale}px ${lineHeight * 1.1 * printScale}px !important; } }`}</style>

      <style>{`@media print { .notebook-paper { padding: var(--paper-padding-top) var(--paper-padding-right) var(--paper-padding-bottom) var(--paper-padding-left) !important; } .notebook-paper.paper-margin-left { padding: var(--paper-padding-top) var(--paper-padding-right) var(--paper-padding-bottom) var(--paper-padding-left) !important; } .paper-college, .paper-wide-lined, .paper-cream, .paper-blue-paper { background-size: 100% var(--print-line-height) !important; background-position: 0 calc(${topMargin}mm + var(--print-line-offset)) !important; } }`}</style>

      <style>{`@page { size: ${printPaperSize} ${orientation}; margin: 0; }`}</style>

      <EditorHeader {...headerProps} />

      <div className="editor-layout">
        <EditorSettings {...settingsProps} />
        <NotePreview {...previewProps} />
      </div>
    </div>
  );
}

export default EditorPage;
