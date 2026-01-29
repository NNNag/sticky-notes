import React, { useEffect, useRef, useState } from "react";

// ================= TYPES =================
type Note = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: string;
  zIndex: number;
};

// ================= CONSTANTS =================
const COLORS = ["#FFF59D", "#FFCCBC", "#C8E6C9", "#BBDEFB", "#E1BEE7"];
const TRASH_HEIGHT = 80;

// ================= MOCK API =================
const mockApi = {
  saveNotes: async (notes: Note[]) => {
    return new Promise<void>((resolve) => {
      console.log("Mock API: saving notes...", notes);
      setTimeout(resolve, 500); // simulate 500ms delay
    });
  },
  loadNotes: async (): Promise<Note[]> => {
    return new Promise((resolve) => {
      const stored = localStorage.getItem("sticky_notes_app");
      const notes = stored ? JSON.parse(stored) : [];
      console.log("Mock API: loading notes...", notes);
      setTimeout(() => resolve(notes), 500); // simulate 500ms delay
    });
  },
};

// ================= HELPER =================
function getContrastColor(hexColor: string) {
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#000000" : "#FFFFFF";
}

// ================= APP =================
export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isOverTrash, setIsOverTrash] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const zIndexRef = useRef(1);

  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    currentMouseY: number;
  } | null>(null);

  // ------------------- LOAD NOTES FROM MOCK API -------------------
  useEffect(() => {
  (async () => {
    const savedNotes = await mockApi.loadNotes();
    setNotes(savedNotes);

    const maxZ = savedNotes.reduce(
      (max, n) => Math.max(max, n.zIndex),
      0
    );
    zIndexRef.current = maxZ + 1;

    setHydrated(true); // ✅ hydration completes AFTER notes are set
  })();
}, []);

  // ------------------- SAVE NOTES TO MOCK API -------------------
  useEffect(() => {
  if (!hydrated) return; // ✅ prevent overwrite on initial mount

  localStorage.setItem("sticky_notes_app", JSON.stringify(notes));
  mockApi.saveNotes(notes);
}, [notes, hydrated]);

  // ------------------- CREATE NOTE -------------------
  const createNote = () => {
    setNotes((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        x: 80,
        y: 80,
        width: 200,
        height: 150,
        text: "",
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        zIndex: zIndexRef.current++,
      },
    ]);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n))
    );
  };

  const removeNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // ------------------- DRAG & BRING TO FRONT -------------------
  const handleMouseDown = (e: React.MouseEvent, note: Note) => {
    const target = e.target as HTMLElement;
    if (
      target.tagName === "TEXTAREA" ||
      target.tagName === "BUTTON" ||
      target.tagName === "INPUT"
    )
      return;

    updateNote(note.id, { zIndex: zIndexRef.current++ });

    dragRef.current = {
      id: note.id,
      startX: e.clientX,
      startY: e.clientY,
      originX: note.x,
      originY: note.y,
      currentMouseY: e.clientY,
    };
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!dragRef.current) return;

      dragRef.current.currentMouseY = e.clientY;
      const viewportHeight = window.innerHeight;
      setIsOverTrash(
        dragRef.current.currentMouseY >= viewportHeight - TRASH_HEIGHT
      );

      const { id, startX, startY, originX, originY } = dragRef.current;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      setNotes((prev) =>
        prev.map((note) =>
          note.id === id
            ? { ...note, x: Math.max(0, originX + dx), y: Math.max(0, originY + dy) }
            : note
        )
      );
    };

    const onMouseUp = () => {
      if (dragRef.current) {
        const viewportHeight = window.innerHeight;
        const overTrash = dragRef.current.currentMouseY >= viewportHeight - TRASH_HEIGHT;
        if (overTrash) removeNote(dragRef.current.id);
      }
      dragRef.current = null;
      setIsOverTrash(false);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  // ------------------- RENDER -------------------
  return (
    <div className="app">
      <button className="create-btn" onClick={createNote}>
        + New Note
      </button>

      <div className="notes-container">
        {notes.map((note) => (
          <div
            key={note.id}
            className="note"
            onMouseDown={(e) => handleMouseDown(e, note)}
            style={{
              position: "absolute",
              left: note.x,
              top: note.y,
              width: note.width,
              height: note.height,
              backgroundColor: note.color,
              zIndex: note.zIndex,
              cursor: dragRef.current?.id === note.id ? "grabbing" : "grab",
              display: "flex",
              flexDirection: "column",
              padding: "5px",
              boxSizing: "border-box",
            }}
          >
            <textarea
              className="note-text"
              value={note.text}
              onChange={(e) => updateNote(note.id, { text: e.target.value })}
              style={{
                flex: 1,
                width: "100%",
                resize: "none",
                border: "none",
                background: "transparent",
                outline: "none",
                color: getContrastColor(note.color),
              }}
            />
            {/* Color Picker */}
            <div style={{ marginTop: "5px", display: "flex", gap: "5px" }}>
              {COLORS.map((c) => (
                <div
                  key={c}
                  onClick={() => updateNote(note.id, { color: c })}
                  style={{
                    backgroundColor: c,
                    width: 20,
                    height: 20,
                    cursor: "pointer",
                    border: c === note.color ? "2px solid #000" : "1px solid #ccc",
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Trash Zone */}
      <div
        className="trash-zone"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: TRASH_HEIGHT,
          background: isOverTrash ? "#ff5555" : "#222",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "bold",
          transition: "background 0.2s",
        }}
      >
        🗑️ Drag here to delete
      </div>
    </div>
  );
}