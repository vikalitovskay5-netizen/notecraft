import { useCallback, useEffect, useRef, useState } from "react";
import { listNotes, putNote, removeNote } from "../services/noteStorage";

const FALLBACK_KEY = "notecraft-notes-fallback";

function readFallback() {
  try { return JSON.parse(localStorage.getItem(FALLBACK_KEY) || "[]"); }
  catch { return []; }
}

export function useNoteLibrary() {
  const [notes, setNotes] = useState([]);
  const [ready, setReady] = useState(false);
  const notesRef = useRef(notes);

  useEffect(() => { notesRef.current = notes; }, [notes]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await listNotes();
        const initial = stored.length ? stored : readFallback();
        if (!stored.length && initial.length) {
          await Promise.all(initial.map(putNote));
          localStorage.removeItem(FALLBACK_KEY);
        }
        if (!cancelled) setNotes(initial.sort((a, b) => b.updatedAt - a.updatedAt));
      } catch {
        if (!cancelled) setNotes(readFallback());
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const saveNote = useCallback(async (note) => {
    const previous = notesRef.current.find((item) => item.id === note.id);
    const updated = { ...previous, ...note, createdAt: note.createdAt || previous?.createdAt || Date.now(), updatedAt: Date.now() };
    setNotes((current) => [updated, ...current.filter((item) => item.id !== updated.id)]);
    try {
      await putNote(updated);
    } catch {
      const next = [updated, ...readFallback().filter((item) => item.id !== updated.id)];
      try { localStorage.setItem(FALLBACK_KEY, JSON.stringify(next)); } catch { /* IndexedDB is the primary store. */ }
    }
    return updated;
  }, []);

  const deleteNote = useCallback(async (id) => {
    setNotes((current) => current.filter((note) => note.id !== id));
    try { await removeNote(id); }
    catch {
      // The fallback below also removes any stale copy if IndexedDB later becomes available.
    }
    try { localStorage.setItem(FALLBACK_KEY, JSON.stringify(readFallback().filter((note) => note.id !== id))); }
    catch { /* Keep the in-memory library usable. */ }
  }, []);

  return { notes, ready, saveNote, deleteNote };
}
