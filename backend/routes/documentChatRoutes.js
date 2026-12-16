import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import Chat from "../models/Chat.js";

export default function createDocumentChatRouter(requestRagService) {
  const router = express.Router();

  router.post("/", authMiddleware, express.json({ limit: "256kb" }), async (req, res) => {
    const token = process.env.RAG_DOCUMENT_TOKEN;
    if (!token) {
      return res.status(503).json({ error: "PDF chat is not configured on this server." });
    }

    try {
      const response = await requestRagService("/document-chat", req.body, {
        headers: { "X-RAG-Document-Token": token },
        timeout: 30_000
      });

      if (response.status === 400 || response.status === 413) {
        const { error } = await response.json();
        return res.status(response.status).json({ error });
      }
      if (!response.ok) {
        return res.status(502).json({ error: "PDF chat is unavailable right now. Try again shortly." });
      }

      const { answer, sources } = await response.json();
      if (typeof answer !== "string" || !answer.trim() || !Array.isArray(sources)) {
        return res.status(502).json({ error: "PDF chat returned an incomplete answer. Try again." });
      }
      try {
        const chat = await Chat.create({
          userId: req.userId,
          question: req.body.question,
          pdfName: req.body.name,
          answer,
          sources
        });
        return res.json({ answer, sources, chatId: chat._id });
      } catch {
        return res.json({
          answer,
          sources,
          historyWarning: "This PDF reply is available in this chat, but saving it to history failed."
        });
      }
    } catch {
      return res.status(502).json({ error: "Couldn't get an answer for this PDF. Try again shortly." });
    }
  });

  router.use((error, _req, res, next) => {
    if (error.type === "entity.too.large") {
      return res.status(413).json({ error: "This PDF request is too large. Try a smaller PDF." });
    }
    if (error.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid PDF chat request." });
    }
    return next(error);
  });

  return router;
}
