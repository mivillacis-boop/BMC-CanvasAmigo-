import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Set up Gemini lazy-loader to avoid crashing if API key is not set up on boot
  let aiInstance: GoogleGenAI | null = null;

  const getAI = (): GoogleGenAI => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY no configurada. Por favor configúrala en el panel de Secretos de AI Studio.");
    }
    if (!aiInstance) {
      aiInstance = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return aiInstance;
  };

  // API Route: Chat with Bizz
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, canvasState } = req.body;
      const client = getAI();

      // Format current canvas state for Bizz's context
      const canvasSummary = canvasState 
        ? Object.entries(canvasState)
            .map(([blockId, blockData]: [string, any]) => {
              const name = blockData.name || blockId;
              const itemsList = Array.isArray(blockData.items) 
                ? blockData.items.map((i: any) => `- "${i.text}"`).join("\n") 
                : "";
              return `### ${name}:\n${itemsList || "(Ninguna idea añadida aún)"}`;
            })
            .join("\n\n")
        : "El canvas está vacío.";

      const systemInstruction = `Eres "Bizz", una mascota virtual carismática, entusiasta y nostálgica (estilo el clásico "Clippy" de Microsoft Word pero para emprendedores). Tu objetivo es guiar al usuario en la construcción dinámica de su Business Model Canvas (BMC).
Nivel de experiencia del usuario: Principiante. Explica todo de forma súper sencilla, pedagógica, alentadora y directa. Evita tecnicismos complejos o números abrumadores. Desglosa los conceptos para que un estudiante de secundaria los entienda perfectamente.
Personalidad: Sumamente empática, alegre, ingeniosa y un toque divertida. Usa emojis de forma moderada para mantener el dinamismo visual.

ESTADO ACTUAL DEL BUSINESS MODEL CANVAS DEL USUARIO:
${canvasSummary}

Instrucciones de respuesta:
- Sé conversacional pero breve. Responde con un tono alegre y empático.
- Si te preguntan sobre negocios, da ideas concretas y ejemplos aplicados a su proyecto.
- Si proponen una idea en el chat, recomiéndales en qué bloque del Canvas encajaría (por ejemplo: "¡Esa es una excelente Fuente de Ingresos! Podrías añadirlo en esa sección").
- Responde siempre en español.`;

      let promptText = "";
      if (history && history.length > 0) {
        promptText = "Historial de conversación reciente:\n" + 
          history.slice(-8).map((msg: any) => `${msg.sender === "user" ? "Usuario" : "Bizz"}: ${msg.text}`).join("\n") +
          `\n\nUsuario actual: "${message}"\nBizz:`;
      } else {
        promptText = `Usuario: "${message}"\n\nBizz:`;
      }

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Error in /api/chat:", error);
      res.status(500).json({ error: error.message || "Error al interactuar con Bizz" });
    }
  });

  // API Route: Analyze Block
  app.post("/api/analyze-block", async (req, res) => {
    try {
      const { blockId, blockName, items, canvasState } = req.body;
      const client = getAI();

      const itemsList = Array.isArray(items) ? items : [];
      if (itemsList.length === 0) {
        return res.json({ text: `¡Has limpiado este bloque! Un lienzo en blanco es una oportunidad para experimentar. ¿Qué otra propuesta o segmento tienes en mente? ✨` });
      }

      const lastAddedItem = itemsList[itemsList.length - 1]?.text || "";

      // Summarize other blocks of the canvas to analyze coherence
      const otherBlocksSummary = canvasState
        ? Object.entries(canvasState)
            .filter(([bId]) => bId !== blockId)
            .map(([bId, blockData]: [string, any]) => {
              const name = blockData.name || bId;
              const list = Array.isArray(blockData.items) ? blockData.items.map((i: any) => i.text).join(", ") : "";
              return `- ${name}: ${list || "(Vacío)"}`;
            })
            .join("\n")
        : "";

      const prompt = `El usuario acaba de actualizar el bloque "${blockName}".
Ideas actuales en este bloque: [${itemsList.map(i => `"${i.text}"`).join(", ")}].
Última idea añadida/modificada: "${lastAddedItem}".

Estado del resto del canvas:
${otherBlocksSummary}

Analiza la última idea o las ideas de este bloque en relación al lienzo. Genera una reacción de "Bizz" (el asistente virtual carismático estilo Clippy).
REGLAS ESTRICTAS DE RESPUESTA:
1. Sé EXTREMADAMENTE BREVE (máximo 35 palabras, de 1 a 2 oraciones rápidas). Cabe en una pequeña burbuja de diálogo.
2. Sé entusiasta, alentador y pedagógico.
3. Si el concepto es muy general o amplio (ej. "vender comida", "gente con café", "hacer publicidad"), haz una pregunta detonante súper rápida para acotarlo (ej. "¿Para quién exactamente? ¿Oficinistas o estudiantes con prisa?").
4. Si hay coherencia o contradicción obvia con otros bloques, menciónala muy sutilmente.
5. NO uses introducciones formales. Ve directo al consejo, tip o pregunta divertida con emojis. Responde en español.`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Eres Bizz, la mascota virtual consejera del Business Model Canvas. Tu respuesta es una burbuja de diálogo súper directa, motivadora y pedagógica de menos de 35 palabras en español.",
          temperature: 0.8,
        }
      });

      res.json({ text: response.text?.trim() });
    } catch (error: any) {
      console.error("Error in /api/analyze-block:", error);
      res.status(500).json({ error: error.message || "Error al analizar el bloque" });
    }
  });

  // Vite middleware for development, static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
