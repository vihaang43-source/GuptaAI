import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

const app = express();
app.use(express.json());

// Helper to parse data URI schemes (base64)
function parseDataUrl(dataUrl: string) {
  if (!dataUrl) return null;
  const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (matches && matches.length === 3) {
    return {
      mimeType: matches[1],
      data: matches[2]
    };
  }
  return null;
}

  // API Route - Chat with streaming option and attachment support
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history = [], attachments = [], model = "gemini-3.5-flash", systemInstruction } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(200).json({
          text: "⚠️ **API Key Missing**: The Gemini API key needs to be configured in **Settings > Secrets**. Please add `GEMINI_API_KEY` to successfully test AI streaming."
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Map roles to Gemini roles ('user' and 'model'), processing any image attachments
      const formattedHistory = history
        .filter((h: any) => h.role === 'user' || h.role === 'assistant')
        .map((h: any) => {
          const parts: any[] = [{ text: h.content || "" }];
          if (h.attachments && Array.isArray(h.attachments)) {
            for (const att of h.attachments) {
              if (att.type?.startsWith("image/") && att.dataUrl) {
                const parsed = parseDataUrl(att.dataUrl);
                if (parsed) {
                  parts.push({
                    inlineData: {
                      mimeType: parsed.mimeType,
                      data: parsed.data
                    }
                  });
                }
              }
            }
          }
          return {
            role: h.role === 'assistant' ? 'model' : 'user',
            parts: parts
          };
        });

      // Build the parts for the current active prompt
      const currentParts: any[] = [{ text: message || "" }];
      if (attachments && Array.isArray(attachments)) {
        for (const att of attachments) {
          if (att.type?.startsWith("image/") && att.dataUrl) {
            const parsed = parseDataUrl(att.dataUrl);
            if (parsed) {
              currentParts.push({
                inlineData: {
                  mimeType: parsed.mimeType,
                  data: parsed.data
                }
              });
            }
          }
        }
      }

      const contents = [
        ...formattedHistory,
        { role: 'user', parts: currentParts }
      ];

      // Set headers for Server-Sent Events (SSE)
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      try {
        const responseStream = await ai.models.generateContentStream({
          model: model,
          contents: contents,
          config: {
            systemInstruction: systemInstruction || undefined,
          }
        });

        for await (const chunk of responseStream) {
          const text = chunk.text || "";
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
        res.write("data: [DONE]\n\n");
        res.end();
      } catch (err: any) {
        console.error("Gemini stream error:", err);
        res.write(`data: ${JSON.stringify({ error: err.message || "Error generating stream" })}\n\n`);
        res.end();
      }
    } catch (error: any) {
      console.error("Main chat handler error:", error);
      res.status(500).json({ error: error.message || "Internal Server Error" });
    }
  });

  // API Route - Generate image using nano banana models (generateContent)
  app.post("/api/generate-image", async (req, res) => {
    try {
      const { prompt, model = "gemini-2.5-flash-image", aspectRatio = "1:1", imageSize = "1K" } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(200).json({
          error: "⚠️ **API Key Missing**: The Gemini API key needs to be configured in **Settings > Secrets**. Please add `GEMINI_API_KEY` to successfully generate images."
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const imageConfig: any = {
        aspectRatio: aspectRatio,
      };

      if (model === "gemini-3.1-flash-image" || model === "gemini-3-pro-image") {
        imageConfig.imageSize = imageSize;
      }

      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          imageConfig: imageConfig,
        },
      });

      let base64Image = "";
      if (response?.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = part.inlineData.data;
            break;
          }
        }
      }

      if (!base64Image) {
        return res.status(200).json({ error: "The model did not return any image data. Try a different prompt or model. (Some prompts may trigger safety filters)." });
      }

      res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
    } catch (err: any) {
      console.error("Image generation error:", err);
      res.status(500).json({ error: err.message || "Error generating image" });
    }
  });

  // Serve static files / Vite middleware
  if (!process.env.VERCEL) {
    if (process.env.NODE_ENV !== "production") {
      import("vite").then(({ createServer: createViteServer }) => {
        createViteServer({
          server: { middlewareMode: true },
          appType: "spa",
        }).then((vite) => {
          app.use(vite.middlewares);
          app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on http://0.0.0.0:${PORT}`);
          });
        }).catch((err) => {
          console.error("Failed to create Vite server:", err);
        });
      }).catch((err) => {
        console.error("Failed to dynamically import Vite:", err);
      });
    } else {
      const distPath = path.join(process.cwd(), "dist");
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
      app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on http://0.0.0.0:${PORT}`);
      });
    }
  }

export default app;
