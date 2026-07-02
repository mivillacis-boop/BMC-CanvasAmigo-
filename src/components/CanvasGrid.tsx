import React from "react";
import * as Icons from "lucide-react";
import { CanvasBlock } from "../types";
import { POST_IT_COLORS } from "../data";

interface CanvasGridProps {
  blocks: CanvasBlock[];
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
}

// Helper to render Lucide icons dynamically
function LucideIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = (Icons as any)[name];
  if (!IconComponent) return <Icons.HelpCircle className={className} />;
  return <IconComponent className={className} />;
}

export default function CanvasGrid({ blocks, selectedBlockId, onSelectBlock }: CanvasGridProps) {
  // Map blocks for easy rendering by ID
  const blockMap = React.useMemo(() => {
    return blocks.reduce((acc, b) => {
      acc[b.id] = b;
      return acc;
    }, {} as Record<string, CanvasBlock>);
  }, [blocks]);

  // Render a single block cell
  const renderBlockCell = (id: string, customClasses = "") => {
    const block = blockMap[id];
    if (!block) return null;

    const isSelected = selectedBlockId === id;

    return (
      <button
        key={id}
        onClick={() => onSelectBlock(id)}
        className={`text-left flex flex-col p-4 bg-white border-2 rounded-2xl transition-all duration-200 hover:shadow-[0_4px_12px_rgba(99,102,241,0.1)] hover:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 group relative overflow-hidden h-full ${
          isSelected 
            ? "border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/10" 
            : "border-slate-200"
        } ${customClasses}`}
      >
        {/* Fill order badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1">
          <span className="text-[10px] font-mono bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded-full border border-slate-200/50 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition">
            Paso {block.order}
          </span>
        </div>

        {/* Title & Icon */}
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-600 group-hover:bg-indigo-100 transition">
            <LucideIcon name={block.iconName} className="w-4 h-4" />
          </div>
          <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight group-hover:text-indigo-900 transition">
            {block.name.split(". ")[1] || block.name}
          </h4>
        </div>

        {/* Mini description */}
        <p className="text-[11px] text-slate-400 font-sans leading-tight mb-3 line-clamp-2">
          {block.description}
        </p>

        {/* Post-it containers (Stickers on the whiteboard) */}
        <div className="flex-1 flex flex-col gap-2 items-stretch overflow-y-auto max-h-[160px] pr-1 custom-scrollbar">
          {block.items.length === 0 ? (
            <div className="text-[11px] text-slate-400 font-sans italic py-4 w-full text-center border-2 border-dashed border-slate-200 rounded-xl">
              + Añadir idea
            </div>
          ) : (
            block.items.map((item, index) => {
              const colorConfig = POST_IT_COLORS.find(c => c.id === item.color) || POST_IT_COLORS[0];
              // Alternating rotation for realistic post-it board look
              const rotation = index % 3 === 0 ? "-rotate-1" : index % 3 === 1 ? "rotate-1" : "rotate-0";

              return (
                <div
                  key={item.id}
                  className={`text-[13px] post-it-font font-bold px-2.5 py-2 rounded shadow-[2px_4px_8px_rgba(0,0,0,0.08)] border-b-2 border-slate-950/10 transition max-w-full break-words relative overflow-hidden ${colorConfig.bg} ${rotation}`}
                  style={{ minWidth: "60px" }}
                >
                  <div className="leading-normal text-slate-800">
                    {item.text}
                  </div>
                  {/* Decorative tape effect */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-1 bg-white/40 rounded-b"></div>
                </div>
              );
            })
          )}
        </div>
      </button>
    );
  };

  return (
    <div id="canvas-grid-root" className="w-full flex flex-col gap-4">
      
      {/* Upper Canvas grid block (5 Columns on Desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 min-h-[500px]">
        
        {/* Col 1: Asociaciones Clave */}
        <div className="md:col-span-1 h-full">
          {renderBlockCell("socios")}
        </div>

        {/* Col 2: Actividades Clave & Recursos Clave */}
        <div className="md:col-span-1 flex flex-col gap-4 h-full">
          <div className="flex-1">{renderBlockCell("actividades")}</div>
          <div className="flex-1">{renderBlockCell("recursos")}</div>
        </div>

        {/* Col 3: Propuestas de Valor */}
        <div className="md:col-span-1 h-full">
          {renderBlockCell("propuestas")}
        </div>

        {/* Col 4: Relaciones con Clientes & Canales */}
        <div className="md:col-span-1 flex flex-col gap-4 h-full">
          <div className="flex-1">{renderBlockCell("relaciones")}</div>
          <div className="flex-1">{renderBlockCell("canales")}</div>
        </div>

        {/* Col 5: Segmentos de Clientes */}
        <div className="md:col-span-1 h-full">
          {renderBlockCell("segmentos")}
        </div>

      </div>

      {/* Lower Canvas grid block (Finances - Costes & Ingresos) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-44 md:h-48">{renderBlockCell("costes")}</div>
        <div className="h-44 md:h-48">{renderBlockCell("ingresos")}</div>
      </div>

    </div>
  );
}
