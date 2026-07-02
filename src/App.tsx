import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, Trash2, Edit3, Check, X, HelpCircle, Sparkles, 
  Send, Download, Upload, RefreshCw, ArrowRight,
  MessageCircle, FileText, Play, RotateCcw, PenTool
} from "lucide-react";
import { CanvasBlock, PostIt, ChatMessage, BizzMood } from "./types";
import { INITIAL_BLOCKS, BUSINESS_TEMPLATES, ONBOARDING_TIPS } from "./data";
import BizzAvatar from "./components/BizzAvatar";
import CanvasGrid from "./components/CanvasGrid";
import BlockDetailPanel from "./components/BlockDetailPanel";

export default function App() {
  // --- STATE INITIALIZATION (Local Storage Fallbacks) ---
  const [phase, setPhase] = useState<'onboarding' | 'canvas'>(() => {
    const saved = localStorage.getItem("canvas_amigo_phase");
    return (saved as 'onboarding' | 'canvas') || 'onboarding';
  });

  const [projectName, setProjectName] = useState(() => {
    const saved = localStorage.getItem("canvas_amigo_project_name");
    return saved || "Mi Proyecto de Emprendimiento";
  });

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(projectName);

  const [blocks, setBlocks] = useState<CanvasBlock[]>(() => {
    const saved = localStorage.getItem("canvas_amigo_blocks");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing stored blocks:", e);
      }
    }
    // Deep copy INITIAL_BLOCKS
    return JSON.parse(JSON.stringify(INITIAL_BLOCKS));
  });

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  // Chat conversation state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("canvas_amigo_chat");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing stored chat:", e);
      }
    }
    return [
      {
        id: "welcome-1",
        sender: "assistant",
        text: "¡Hola! Soy Bizz, tu compañero de aventuras empresariales. Escríbeme aquí para consultarme lo que quieras sobre tu idea de negocio o pídeme consejos para rellenar tu Canvas. ¡Estoy listo para hacer una lluvia de ideas contigo! 💡🚀",
        timestamp: Date.now()
      }
    ];
  });

  const [chatInput, setChatInput] = useState("");
  const [isBizzWriting, setIsBizzWriting] = useState(false);
  const [bizzMood, setBizzMood] = useState<BizzMood>("neutral");
  const [bizzBubbleText, setBizzBubbleText] = useState<string>(
    "¡Hola! Haz clic en cualquier bloque del Canvas para empezar a pegar tus notas. ¡Yo te guiaré con gusto! 🔍"
  );

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem("canvas_amigo_phase", phase);
  }, [phase]);

  useEffect(() => {
    localStorage.setItem("canvas_amigo_project_name", projectName);
  }, [projectName]);

  useEffect(() => {
    localStorage.setItem("canvas_amigo_blocks", JSON.stringify(blocks));
  }, [blocks]);

  useEffect(() => {
    localStorage.setItem("canvas_amigo_chat", JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isBizzWriting]);

  // Helper to get formatted state of canvas for AI contextualization
  const getCanvasContext = (currentBlocks = blocks) => {
    return currentBlocks.reduce((acc, block) => {
      acc[block.id] = {
        name: block.name,
        items: block.items.map(item => ({ text: item.text, color: item.color }))
      };
      return acc;
    }, {} as Record<string, { name: string; items: { text: string; color: string }[] }>);
  };

  // --- AI API CALLS ---

  // Trigger pro-active block suggestion from Bizz
  const triggerProactiveAnalysis = async (blockId: string, updatedItems: PostIt[], currentBlocks: CanvasBlock[]) => {
    setIsBizzWriting(true);
    setBizzMood("thinking");

    const block = currentBlocks.find(b => b.id === blockId);
    if (!block) return;

    try {
      const response = await fetch("/api/analyze-block", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blockId,
          blockName: block.name,
          items: updatedItems,
          canvasState: getCanvasContext(currentBlocks)
        })
      });

      if (!response.ok) throw new Error("Fallo en la comunicación con Bizz");

      const data = await response.json();
      if (data.text) {
        setBizzBubbleText(data.text);
        
        // Dynamically choose mood based on words or random cheerful mood
        const text = data.text.toLowerCase();
        if (text.includes("?") || text.includes("¿")) {
          setBizzMood("curious");
        } else if (text.includes("buen") || text.includes("excelente") || text.includes("genial") || text.includes("!") || text.includes("¡")) {
          setBizzMood("excited");
        } else if (text.includes("idea") || text.includes("piensa") || text.includes("crea")) {
          setBizzMood("idea");
        } else {
          setBizzMood("happy");
        }
      }
    } catch (error) {
      console.error("Proactive analysis error:", error);
      // Friendly fallback so the app doesn't look broken
      setBizzBubbleText("¡Vaya! Parece que estoy un poco desconectado de mi servidor de ideas en este momento, pero sigue así. ¡Tus notas pegadas se ven espectaculares! 🔌✨");
      setBizzMood("neutral");
    } finally {
      setIsBizzWriting(false);
    }
  };

  // Chat reply from Bizz
  const handleSendChatMessage = async (customMessageText?: string) => {
    const textToSend = (customMessageText || chatInput).trim();
    if (!textToSend) return;

    // Clear input if sending from form
    if (!customMessageText) {
      setChatInput("");
    }

    // Add user message
    const userMsgId = "user-" + Date.now();
    const newUserMessage: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: textToSend,
      timestamp: Date.now()
    };

    const updatedHistory = [...chatMessages, newUserMessage];
    setChatMessages(updatedHistory);
    setIsBizzWriting(true);
    setBizzMood("thinking");
    setBizzBubbleText("Mmm... déjame pensar en una gran respuesta emprendedora para ti... 🤔");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: updatedHistory,
          canvasState: getCanvasContext()
        })
      });

      if (!response.ok) throw new Error("Fallo en la comunicación con Bizz");

      const data = await response.json();
      if (data.text) {
        // Add assistant message
        setChatMessages(prev => [
          ...prev,
          {
            id: "bizz-" + Date.now(),
            sender: "assistant",
            text: data.text,
            timestamp: Date.now()
          }
        ]);

        setBizzBubbleText("¡Te acabo de responder en el chat! Dale un vistazo. 👇✨");
        setBizzMood("happy");
      }
    } catch (error) {
      console.error("Chat error:", error);
      setChatMessages(prev => [
        ...prev,
        {
          id: "bizz-error-" + Date.now(),
          sender: "assistant",
          text: "¡Ups! Me dio un calambre en mis cables de clip y no pude completar la respuesta. ¿Podrías intentar enviármela de nuevo? 🔌🤖",
          timestamp: Date.now()
        }
      ]);
      setBizzBubbleText("¡Ay! Tuve un pequeño fallo de conexión. ¿Volvemos a intentarlo? ⚡");
      setBizzMood("neutral");
    } finally {
      setIsBizzWriting(false);
    }
  };

  // --- CANVAS OPERATIONS ---

  const handleAddItem = (blockId: string, text: string, color: string) => {
    const newItem: PostIt = {
      id: "postit-" + Math.random().toString(36).substr(2, 9),
      text,
      color,
      createdAt: Date.now()
    };

    const updatedBlocks = blocks.map(block => {
      if (block.id === blockId) {
        return {
          ...block,
          items: [...block.items, newItem]
        };
      }
      return block;
    });

    setBlocks(updatedBlocks);
    
    // Proactively ask Bizz to analyze
    const blockItems = updatedBlocks.find(b => b.id === blockId)?.items || [];
    triggerProactiveAnalysis(blockId, blockItems, updatedBlocks);
  };

  const handleUpdateItem = (blockId: string, itemId: string, text: string, color: string) => {
    const updatedBlocks = blocks.map(block => {
      if (block.id === blockId) {
        return {
          ...block,
          items: block.items.map(item => {
            if (item.id === itemId) {
              return { ...item, text, color };
            }
            return item;
          })
        };
      }
      return block;
    });

    setBlocks(updatedBlocks);

    // Proactively ask Bizz to analyze
    const blockItems = updatedBlocks.find(b => b.id === blockId)?.items || [];
    triggerProactiveAnalysis(blockId, blockItems, updatedBlocks);
  };

  const handleDeleteItem = (blockId: string, itemId: string) => {
    const updatedBlocks = blocks.map(block => {
      if (block.id === blockId) {
        return {
          ...block,
          items: block.items.filter(item => item.id !== itemId)
        };
      }
      return block;
    });

    setBlocks(updatedBlocks);

    // Proactively ask Bizz to analyze
    const blockItems = updatedBlocks.find(b => b.id === blockId)?.items || [];
    triggerProactiveAnalysis(blockId, blockItems, updatedBlocks);
  };

  // Template Loading
  const loadTemplate = (templateKey: keyof typeof BUSINESS_TEMPLATES) => {
    const template = BUSINESS_TEMPLATES[templateKey];
    if (!template) return;

    if (confirm(`¿Estás seguro de que quieres cargar el ejemplo de "${template.name}"? Se sobrescribirá tu lienzo actual.`)) {
      const updatedBlocks = JSON.parse(JSON.stringify(INITIAL_BLOCKS)).map((block: CanvasBlock) => {
        const templateItems = template.blocks[block.id] || [];
        return {
          ...block,
          items: templateItems.map((item: any) => ({
            id: "postit-" + Math.random().toString(36).substr(2, 9),
            text: item.text,
            color: item.color,
            createdAt: Date.now()
          }))
        };
      });

      setBlocks(updatedBlocks);
      setProjectName(template.name);
      setNameInput(template.name);
      setSelectedBlockId(null);

      // Welcome template loaded dialog
      setBizzBubbleText(`¡He cargado el ejemplo de "${template.name}"! Analiza cómo conectan todos los bloques entre sí. ¡Es una gran guía! 💡🎓`);
      setBizzMood("excited");
    }
  };

  const clearCanvas = () => {
    if (confirm("¿Estás completamente seguro de que deseas vaciar tu Canvas? Perderás todas tus notas adhesivas actuales.")) {
      const resetBlocks = JSON.parse(JSON.stringify(INITIAL_BLOCKS));
      setBlocks(resetBlocks);
      setProjectName("Mi Proyecto de Emprendimiento");
      setNameInput("Mi Proyecto de Emprendimiento");
      setSelectedBlockId(null);
      setBizzBubbleText("¡Lienzo limpio! Una mesa de trabajo vacía es el mejor lugar para inventar el futuro. ¿Por dónde empezamos hoy? 🚀⭐");
      setBizzMood("happy");
    }
  };

  // Export Canvas
  const exportCanvas = () => {
    const exportData = {
      appName: "CanvasAmigo",
      projectName,
      blocks,
      exportedAt: Date.now()
    };

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportData, null, 2)
    )}`;
    
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `CanvasAmigo_${projectName.replace(/\s+/g, "_")}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setBizzBubbleText("¡Canvas exportado con éxito! Se ha descargado un archivo JSON que puedes volver a cargar cuando quieras. 💾✨");
    setBizzMood("happy");
  };

  // Import Canvas
  const importCanvas = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.appName === "CanvasAmigo" && Array.isArray(imported.blocks)) {
          setBlocks(imported.blocks);
          if (imported.projectName) {
            setProjectName(imported.projectName);
            setNameInput(imported.projectName);
          }
          setSelectedBlockId(null);
          setBizzBubbleText("¡Archivo cargado con éxito! Tu Canvas ha sido restaurado exactamente como lo guardaste. ¡Sigamos trabajando! 📂🎉");
          setBizzMood("excited");
        } else {
          alert("El archivo JSON no corresponde a un formato válido de CanvasAmigo.");
        }
      } catch (err) {
        alert("Error al leer el archivo JSON.");
        console.error(err);
      }
    };
    reader.readAsText(file);
  };

  const handleSaveProjectName = () => {
    if (nameInput.trim()) {
      setProjectName(nameInput.trim());
      setIsEditingName(false);
      setBizzBubbleText(`¡Gran nombre: "${nameInput.trim()}"! Suena como el próximo unicornio del mercado. 🦄🚀`);
      setBizzMood("excited");
    } else {
      setNameInput(projectName);
      setIsEditingName(false);
    }
  };

  // Quick Chat Suggestion Chips
  const handleQuickQuestion = (question: string) => {
    handleSendChatMessage(question);
  };

  // Render Onboarding (Fase 1)
  if (phase === 'onboarding') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-4 md:p-6 select-none relative overflow-hidden">
        {/* Soft background decor */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-100 rounded-full blur-3xl opacity-60"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-100 rounded-full blur-3xl opacity-60"></div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-2xl bg-white border border-slate-100 rounded-3xl shadow-2xl p-6 md:p-10 relative z-1"
        >
          {/* Header Badge */}
          <div className="flex justify-center mb-4">
            <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold font-mono px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              CanvasAmigo v1.0
            </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-sans font-extrabold text-slate-900 text-center tracking-tight leading-none mb-3">
            ¡Hola, Futuro Emprendedor!
          </h1>
          <p className="text-sm md:text-base text-slate-500 font-sans text-center max-w-md mx-auto mb-8">
            Diseña el modelo de negocio para tu idea de forma visual, amigable y guiado paso a paso por Inteligencia Artificial.
          </p>

          {/* Mini Explanation */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 mb-8">
            <h2 className="font-sans font-bold text-slate-800 text-sm mb-2 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-slate-600" />
              ¿Qué es el Business Model Canvas?
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              Es una herramienta visual súper potente que te permite plasmar e interconectar los <strong>9 pilares clave</strong> de un negocio en una sola hoja. En lugar de escribir planes pesados de 50 páginas, creas un borrador dinámico usando notas adhesivas (post-its) que puedes modificar a medida que aprendes.
            </p>
          </div>

          {/* 3-4 Key Onboarding Tips */}
          <div className="mb-8">
            <h3 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider mb-4">
              Consejos clave para tu primer lienzo:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ONBOARDING_TIPS.map((tip, index) => (
                <div key={index} className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xs font-bold font-mono">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 font-sans">{tip.title}</h4>
                    <p className="text-[11px] text-slate-500 font-sans mt-0.5 leading-relaxed">
                      {tip.desc.replace(/\*\*/g, '')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Input Project Name */}
          <div className="mb-8 max-w-md mx-auto">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2 font-sans text-center">
              ¿Cuál es el nombre de tu proyecto o idea?
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Ej: Cafetería Orgánica Coffeeland"
              maxLength={40}
              className="w-full text-center text-sm px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 rounded-xl focus:outline-none transition font-sans font-semibold text-slate-800"
            />
          </div>

          {/* Call to Action Button */}
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={() => {
                if (nameInput.trim()) {
                  setProjectName(nameInput.trim());
                }
                setPhase('canvas');
              }}
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-sans font-bold text-sm rounded-xl shadow-lg hover:shadow-xl transition duration-150 flex items-center justify-center gap-2 group"
            >
              <span>[¡Entendido, vamos al Canvas!]</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition duration-150" />
            </button>
            <span className="text-[10px] text-slate-400 font-sans">
              No te preocupes, podrás cambiar el nombre más adelante.
            </span>
          </div>

        </motion.div>
      </div>
    );
  }

  // Active Block for sidebar detail panel
  const activeBlock = blocks.find(b => b.id === selectedBlockId);

  // Render Canvas Board (Fase 2 + 3)
  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 flex flex-col font-sans select-none">
      
      {/* HEADER SECTION */}
      <header className="bg-white border-b-2 border-slate-200 py-4 px-6 sticky top-0 z-20 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Project Name */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-indigo-600 text-white p-2 rounded-xl shadow-md">
            <PenTool className="w-5 h-5" />
            <span className="font-sans font-black tracking-tight text-md">Canvas<span className="text-indigo-200">Amigo</span></span>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

          {/* Editable Project Name */}
          <div className="flex-1 md:flex-initial">
            {isEditingName ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onBlur={handleSaveProjectName}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveProjectName();
                    if (e.key === "Escape") {
                      setNameInput(projectName);
                      setIsEditingName(false);
                    }
                  }}
                  autoFocus
                  maxLength={45}
                  className="px-2.5 py-1 text-sm font-bold text-slate-800 border-2 border-indigo-400 rounded-lg focus:outline-none bg-slate-50"
                />
                <button
                  onClick={handleSaveProjectName}
                  className="p-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 group cursor-pointer" onClick={() => setIsEditingName(true)}>
                <h2 className="text-sm md:text-md font-sans font-bold text-slate-800 tracking-tight group-hover:text-indigo-600 transition">
                  {projectName}
                </h2>
                <Edit3 className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-400 transition" />
              </div>
            )}
          </div>
        </div>

        {/* Action Controls & Templates */}
        <div className="flex items-center flex-wrap gap-2 w-full md:w-auto justify-end">
          
          {/* Preset templates loader selector */}
          <div className="flex items-center gap-1 bg-slate-100 border-2 border-slate-200 p-1 rounded-xl">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 font-sans">
              Cargar ejemplo:
            </span>
            <button
              onClick={() => loadTemplate("cafe")}
              className="px-2.5 py-1.5 hover:bg-white text-[10px] font-bold text-slate-700 hover:text-indigo-600 rounded-lg font-sans transition shadow-sm border border-transparent hover:border-slate-200/50"
            >
              ☕ Café Eco
            </button>
            <button
              onClick={() => loadTemplate("paseador")}
              className="px-2.5 py-1.5 hover:bg-white text-[10px] font-bold text-slate-700 hover:text-indigo-600 rounded-lg font-sans transition shadow-sm border border-transparent hover:border-slate-200/50"
            >
              🐶 Paseador App
            </button>
            <button
              onClick={() => loadTemplate("calcetines")}
              className="px-2.5 py-1.5 hover:bg-white text-[10px] font-bold text-slate-700 hover:text-indigo-600 rounded-lg font-sans transition shadow-sm border border-transparent hover:border-slate-200/50"
            >
              🧦 Suscripción
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Export JSON Button */}
            <button
              onClick={exportCanvas}
              className="p-2.5 hover:bg-slate-50 text-slate-600 border-2 border-slate-200 rounded-xl transition flex items-center justify-center gap-1.5 text-xs font-bold font-sans"
              title="Guardar archivo localmente"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Exportar</span>
            </button>

            {/* Import JSON hidden input and button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={importCanvas}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 hover:bg-slate-50 text-slate-600 border-2 border-slate-200 rounded-xl transition flex items-center justify-center gap-1.5 text-xs font-bold font-sans"
              title="Cargar archivo existente"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Importar</span>
            </button>

            {/* Reset / Clear Button */}
            <button
              onClick={clearCanvas}
              className="p-2.5 hover:bg-rose-50 text-rose-600 hover:border-rose-200 border-2 border-slate-200 rounded-xl transition flex items-center justify-center gap-1.5 text-xs font-bold font-sans"
              title="Reiniciar lienzo"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Limpiar</span>
            </button>

            {/* Go back to Onboarding */}
            <button
              onClick={() => setPhase('onboarding')}
              className="p-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl transition text-xs font-bold font-sans flex items-center gap-1"
              title="Ver guía de bienvenida"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Ver Guía</span>
            </button>
          </div>

        </div>

      </header>

      {/* DASHBOARD WORKSPACE (Bento Grid split) */}
      <main className="flex-1 p-6 flex flex-col lg:flex-row gap-6 items-stretch max-w-7xl mx-auto w-full overflow-hidden">
        
        {/* LEFT COLUMN: THE WHITEBOARD (Business Model Canvas Grid) */}
        <div className="flex-1 flex flex-col gap-4">
          
          <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-md flex items-center justify-between border-2 border-slate-800">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <p className="text-[11px] font-sans text-slate-400">
                Pizarra activa: Haz clic en cualquiera de los 9 bloques del Canvas para editar sus notas adhesivas.
              </p>
            </div>
            
            {/* Instructions helper tooltip */}
            <span className="text-[10px] font-semibold bg-slate-900 border border-slate-800 rounded-lg px-2 py-0.5 text-indigo-400 font-sans hidden sm:block">
              Orden recomendado: Sigue los números de los pasos
            </span>
          </div>

          {/* Dynamic Whiteboard Grid */}
          <div className="flex-1">
            <CanvasGrid
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              onSelectBlock={(id) => setSelectedBlockId(id)}
            />
          </div>

        </div>

        {/* RIGHT COLUMN: BIZZ & DETAILED AREA (The AI Assistant Workspace) */}
        <div className="w-full lg:w-[360px] flex flex-col gap-4 items-stretch">
          
          {/* BIZZ MASCOT BOX (Fixed atop the assistant space) */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col items-center">
            
            {/* The actual character rendering */}
            <BizzAvatar
              mood={bizzMood}
              bubbleText={bizzBubbleText}
              isWriting={isBizzWriting}
            />

          </div>

          {/* LOWER WORKSPACE CARD: Toggle between Bizz Chat (default) and Block Editor (active block) */}
          <div className="flex-1 flex flex-col min-h-[350px]">
            <AnimatePresence mode="wait">
              {activeBlock ? (
                // 1. BLOCK EDITOR PANEL (When a block is selected)
                <motion.div
                  key="block-editor"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="flex-1 flex flex-col h-full"
                >
                  <BlockDetailPanel
                    block={activeBlock}
                    onAddItem={handleAddItem}
                    onUpdateItem={handleUpdateItem}
                    onDeleteItem={handleDeleteItem}
                    onClose={() => setSelectedBlockId(null)}
                  />
                  
                  {/* Action button to quickly jump back to Chat */}
                  <button
                    onClick={() => setSelectedBlockId(null)}
                    className="mt-3 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans font-bold text-xs rounded-xl border border-slate-200 transition flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Volver a chatear con Bizz</span>
                  </button>
                </motion.div>
              ) : (
                // 2. BIZZ PERMANENT CHAT PANEL (No block selected)
                <motion.div
                  key="bizz-chat"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white border-2 border-slate-200 shadow-xl rounded-2xl flex flex-col flex-1 overflow-hidden"
                >
                  {/* Chat Header */}
                  <div className="px-5 py-4 border-b-2 border-slate-200 bg-slate-50/50 flex items-center justify-between">
                    <div>
                      <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-1.5">
                        <MessageCircle className="w-4 h-4 text-indigo-600" />
                        <span>Pregúntale a Bizz</span>
                      </h3>
                      <p className="text-[10px] text-slate-400 font-sans">Lluvia de ideas y consultas para tu emprendimiento</p>
                    </div>
                  </div>

                  {/* Chat messages viewport */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-3 max-h-[300px] lg:max-h-[340px] custom-scrollbar">
                    {chatMessages.map((msg) => {
                      const isUser = msg.sender === "user";
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[85%] text-xs p-3 rounded-xl font-sans leading-relaxed ${
                              isUser
                                ? "bg-indigo-600 text-white font-medium rounded-tr-none shadow-sm"
                                : "bg-slate-100 text-slate-700 border border-slate-200/50 rounded-tl-none font-normal"
                            }`}
                          >
                            {msg.text}
                          </div>
                        </div>
                      );
                    })}
                    
                    {/* Writing loading indicator */}
                    {isBizzWriting && (
                      <div className="flex justify-start">
                        <div className="bg-slate-100 border border-slate-200 text-slate-400 p-3 rounded-xl rounded-tl-none flex items-center gap-1.5">
                          <span className="text-[10px] font-sans">Bizz está redactando...</span>
                          <span className="flex space-x-0.5">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-75"></span>
                            <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce delay-150"></span>
                          </span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Beginner Suggestion Quick Chips */}
                  <div className="px-4 py-2 bg-slate-50/50 border-t-2 border-slate-200">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 font-sans">
                      Preguntas recomendadas para empezar:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <button
                        onClick={() => handleQuickQuestion("¿Cómo puedo monetizar esta idea de negocio?")}
                        className="text-[9px] font-bold font-sans bg-white hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-200 text-slate-600 hover:text-indigo-700 px-2 py-1 rounded-lg transition"
                      >
                        💸 ¿Cómo monetizar?
                      </button>
                      <button
                        onClick={() => handleQuickQuestion("¿Qué canales son los mejores para llegar a mis clientes?")}
                        className="text-[9px] font-bold font-sans bg-white hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-200 text-slate-600 hover:text-indigo-700 px-2 py-1 rounded-lg transition"
                      >
                        📣 Canales de llegada
                      </button>
                      <button
                        onClick={() => handleQuickQuestion("¿Cómo valido si mi propuesta de valor es realmente atractiva?")}
                        className="text-[9px] font-bold font-sans bg-white hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-200 text-slate-600 hover:text-indigo-700 px-2 py-1 rounded-lg transition"
                      >
                        🎯 Validar propuesta
                      </button>
                    </div>
                  </div>

                  {/* Interactive Permanent Chat Bar */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendChatMessage();
                    }}
                    className="p-3 border-t-2 border-slate-200 flex gap-2 items-center bg-slate-50/20"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Pregunta a Bizz, ej: ¿Cómo consigo socios?"
                      disabled={isBizzWriting}
                      className="flex-1 text-xs px-3 py-2.5 bg-white border-2 border-slate-200 focus:border-indigo-500 rounded-xl focus:outline-none font-sans text-slate-800 disabled:bg-slate-50 disabled:text-slate-400 transition"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || isBizzWriting}
                      className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 rounded-xl transition flex items-center justify-center shadow-sm"
                      title="Enviar mensaje"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </main>

      {/* FOOTER BAR */}
      <footer className="bg-white border-t border-slate-100 py-3 px-6 text-center text-[10px] text-slate-400 font-sans mt-8">
        <p>© 2026 CanvasAmigo. Diseñado para simplificar el emprendimiento. Desarrollado con tecnología de Inteligencia Artificial Gemini de Google.</p>
      </footer>

    </div>
  );
}
