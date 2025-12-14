import express from "express";
import { processVoiceMessage, processAudioFile } from "../controllers/chatbotController.js";
import upload from "../middleware/multer.js";

const chatbotRouter = express.Router();

// Route for processing text messages
chatbotRouter.post("/message", processVoiceMessage);

// Route for processing audio files (voice messages)
chatbotRouter.post("/audio", upload.single("audio"), processAudioFile);

export default chatbotRouter;
