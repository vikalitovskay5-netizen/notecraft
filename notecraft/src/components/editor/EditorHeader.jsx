
import { ArrowLeft, Download, Image } from "lucide-react";

function EditorHeader({ goHome, downloadText, exportPng }) {
  return (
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
  );
}

export default EditorHeader;
