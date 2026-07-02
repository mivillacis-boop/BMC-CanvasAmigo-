import React, { useState } from "react";
import { Plus, Trash2, Edit3, Check, X, HelpCircle, Sparkles } from "lucide-react";
import { CanvasBlock, PostIt } from "../types";
import { POST_IT_COLORS } from "../data";

interface BlockDetailPanelProps {
  block: CanvasBlock;
  onAddItem: (blockId: string, text: string, color: string) => void;
  onUpdateItem: (blockId: string, itemId: string, text: string, color: string) => void;
  onDeleteItem: (blockId: string, itemId: string) => void;
  onClose: () => void;
}

export default function BlockDetailPanel({
  block,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onClose
}: BlockDetailPanelProps) {
  const [newText, setNewText] = useState("");
  const [selectedColor, setSelectedColor] = useState("yellow");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [showQuestions, setShowQuestions] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    onAddItem(block.id, newText.trim(), selectedColor);
    setNewText("");
  };

  const startEdit = (item: PostIt) => {
    setEditingId(item.id);
    setEditText(item.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const saveEdit = (item: PostIt) => {
    if (!editText.trim()) return;
    onUpdateItem(block.id, item.id, editText.trim(), item.color);
    setEditingId(null);
    setEditText("");
  };

  const handleColorChange = (item: PostIt, colorId: string) => {
    onUpdateItem(block.id, item.id, item.text, colorId);
  };

  return (
    <div id="block-detail-panel" className="bg-white rounded-2xl border-2 border-slate-200 shadow-xl overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div>
          <h3 className="font-sans font-bold text-slate-800 text-lg flex items-center gap-2">
            <span>{block.name}</span>
          </h3>
          <p className="text-xs text-slate-500 font-sans mt-0.5">Orden recomendado: #{block.order}</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition"
          title="Cerrar panel"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-5 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
        {/* Description & Trigger Questions */}
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4">
          <p className="text-sm text-slate-700 font-sans leading-relaxed mb-3 font-medium">
            {block.description}
          </p>
          
          <button
            onClick={() => setShowQuestions(!showQuestions)}
            className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 font-sans"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showQuestions ? "Ocultar preguntas guía" : "Mostrar preguntas guía"}
          </button>

          {showQuestions && (
            <ul className="mt-3 space-y-2 pl-4 list-disc text-xs text-slate-600 font-sans leading-relaxed">
              {block.questions.map((q, idx) => (
                <li key={idx} className="marker:text-indigo-400">{q}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Add Post-it Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider font-sans">
            Añadir nota adhesiva (Post-it)
          </label>
          <div className="relative">
            <textarea
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder={block.placeholder}
              rows={3}
              maxLength={150}
              className="w-full text-sm p-3 border-2 border-slate-200 rounded-xl focus:border-indigo-400 focus:outline-none transition font-sans resize-none"
            />
            <span className="absolute bottom-2.5 right-2.5 text-[10px] text-slate-400 font-mono">
              {newText.length}/150
            </span>
          </div>

          {/* Color selector for the new Post-it */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-sans font-medium">Color:</span>
              <div className="flex gap-1.5">
                {POST_IT_COLORS.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setSelectedColor(col.id)}
                    className={`w-6 h-6 rounded-full border-2 transition relative ${col.bg.split(" ")[0]} ${
                      selectedColor === col.id ? "border-slate-800 scale-110 shadow-sm" : "border-transparent"
                    }`}
                    title={`Color ${col.id}`}
                  >
                    {selectedColor === col.id && (
                      <span className="absolute inset-0 flex items-center justify-center text-[10px] text-slate-800 font-bold">
                        ✓
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!newText.trim()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold rounded-xl text-xs font-sans transition flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Pegar Post-it</span>
            </button>
          </div>
        </form>

        {/* Current Post-its */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider font-sans">
            Notas en esta sección ({block.items.length})
          </h4>

          {block.items.length === 0 ? (
            <div className="border-2 border-dashed border-slate-100 rounded-xl p-8 text-center text-slate-400 font-sans text-sm">
              No hay notas pegadas aquí. ¡Agrega tu primera idea usando el formulario de arriba! 🚀
            </div>
          ) : (
            <div className="space-y-3">
              {block.items.map((item) => {
                const colorConfig = POST_IT_COLORS.find((c) => c.id === item.color) || POST_IT_COLORS[0];
                const isEditing = editingId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`border-2 rounded-xl p-4 transition duration-200 relative group shadow-sm ${colorConfig.bg}`}
                  >
                    {/* Left strip color indicator */}
                    <div className={`absolute top-0 left-0 bottom-0 w-1.5 rounded-l-lg ${colorConfig.accent}`}></div>

                    {isEditing ? (
                      <div className="space-y-3 pl-2">
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          maxLength={150}
                          rows={2}
                          className="w-full text-base post-it-font font-bold p-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-400 text-slate-800"
                        />
                        <div className="flex justify-between items-center">
                          {/* Color selector while editing */}
                          <div className="flex gap-1">
                            {POST_IT_COLORS.map((col) => (
                              <button
                                key={col.id}
                                type="button"
                                onClick={() => handleColorChange(item, col.id)}
                                className={`w-4 h-4 rounded-full border border-slate-300 ${col.bg.split(" ")[0]} ${
                                  item.color === col.id ? "scale-110 ring-1 ring-slate-800" : ""
                                }`}
                              />
                            ))}
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={cancelEdit}
                              className="p-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-md text-slate-500 hover:text-slate-700 transition"
                              title="Cancelar"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => saveEdit(item)}
                              disabled={!editText.trim()}
                              className="p-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-md transition"
                              title="Guardar"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="pl-2">
                        <p className="text-[15px] post-it-font leading-relaxed text-slate-800 font-bold break-words">
                          {item.text}
                        </p>
                        
                        {/* Footer details / action buttons */}
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 font-sans border-t border-slate-900/5 pt-2">
                          <span className="font-mono text-[9px] opacity-75">
                            {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>

                          <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition">
                            {/* Fast color picker circle buttons */}
                            <div className="flex gap-0.5 mr-2">
                              {POST_IT_COLORS.map((col) => (
                                <button
                                  key={col.id}
                                  type="button"
                                  onClick={() => handleColorChange(item, col.id)}
                                  className={`w-3.5 h-3.5 rounded-full border border-slate-900/10 ${col.bg.split(" ")[0]} ${
                                    item.color === col.id ? "ring-1 ring-slate-800" : ""
                                  }`}
                                  title={`Cambiar a ${col.id}`}
                                />
                              ))}
                            </div>

                            <button
                              onClick={() => startEdit(item)}
                              className="p-1 hover:bg-white/50 rounded text-slate-600 hover:text-slate-900 transition"
                              title="Editar nota"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteItem(block.id, item.id)}
                              className="p-1 hover:bg-white/50 rounded text-red-600 hover:text-red-800 transition"
                              title="Eliminar nota"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
