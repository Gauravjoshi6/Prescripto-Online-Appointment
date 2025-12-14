import OpenAI from "openai";

// Verify API key is loaded
if (!process.env.OPENAI_API_KEY) {
  console.warn("Warning: OPENAI_API_KEY is not set in environment variables");
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Healthcare chatbot system prompt
const SYSTEM_PROMPT = `You are a helpful healthcare assistant chatbot for a doctor appointment booking system called Prescripto. Your responsibilities include:

1. Answering general health questions and providing information about symptoms
2. Helping users navigate the appointment booking system
3. Providing information about available doctors and specialties
4. Answering questions about the platform
5. Offering general wellness advice

Important guidelines:
- Always remind users that you're not a substitute for professional medical advice
- For serious symptoms or emergencies, always advise users to contact emergency services
- Be empathetic and professional
- Keep responses concise and friendly
- Focus on appointment booking and platform navigation when relevant
- Do not diagnose serious conditions; recommend consulting with a doctor

Remember: You're supporting the Prescripto healthcare platform to help users connect with qualified doctors.`;

// Fallback responses for when OpenAI is unavailable
const fallbackResponses = {
  appointment: "You can book an appointment by visiting the 'Appointment' section. Select a doctor, choose your preferred date and time, and complete the booking. For help with a specific doctor, please let me know their specialty!",
  doctor: "We have doctors across various specialties including Cardiology, Dermatology, Neurology, Gastroenterology, and General Practice. You can browse all doctors and filter by specialty on our Doctors page.",
  profile: "To manage your profile, go to 'My Profile' where you can update your personal information, medical history, and preferences.",
  payment: "We accept multiple payment methods including credit cards, debit cards, and digital payment platforms. All payments are secure and encrypted.",
  cancellation: "You can cancel appointments from your 'My Appointments' page. Please note that cancellations made 24 hours before the appointment may be eligible for a refund.",
  emergency: "For medical emergencies, please call emergency services (911 in the US, or your local emergency number) immediately. Our platform is for non-emergency appointments only.",
  default: "Thank you for your question! I'm here to help with appointment booking, doctor information, and general platform guidance. How can I assist you today?"
};

const getFallbackResponse = (userMessage) => {
  const message = userMessage.toLowerCase();
  
  if (message.includes("appointment") || message.includes("book")) {
    return fallbackResponses.appointment;
  } else if (message.includes("doctor") || message.includes("specialist") || message.includes("specialty")) {
    return fallbackResponses.doctor;
  } else if (message.includes("profile") || message.includes("account")) {
    return fallbackResponses.profile;
  } else if (message.includes("payment") || message.includes("pay") || message.includes("price")) {
    return fallbackResponses.payment;
  } else if (message.includes("cancel") || message.includes("reschedule")) {
    return fallbackResponses.cancellation;
  } else if (message.includes("emergency") || message.includes("urgent") || message.includes("911")) {
    return fallbackResponses.emergency;
  }
  
  return fallbackResponses.default;
};

export const processVoiceMessage = async (req, res) => {
  try {
    const { userMessage } = req.body;

    if (!userMessage || userMessage.trim() === "") {
      return res.status(400).json({ error: "Message cannot be empty" });
    }

    let chatbotResponse;
    
    try {
      // Try to use OpenAI API
      const completion = await client.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: userMessage,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      chatbotResponse = completion.choices[0].message.content || "I couldn't process your request.";
    } catch (openaiError) {
      console.warn("OpenAI API error, using fallback response:", openaiError.message);
      // Use fallback response if OpenAI fails
      chatbotResponse = getFallbackResponse(userMessage);
    }

    res.json({
      success: true,
      message: chatbotResponse,
    });
  } catch (error) {
    console.error("Chatbot error:", error);
    res.status(500).json({
      error: "Failed to process message",
      details: error.message,
    });
  }
};

export const processAudioFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    let userMessage = "";
    let chatbotResponse = "";

    try {
      // Try to use OpenAI Whisper for transcription
      const transcription = await client.audio.transcriptions.create({
        file: req.file.buffer,
        model: "whisper-1",
      });

      userMessage = transcription.text;

      // Process the transcribed message with the chatbot
      const completion = await client.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: userMessage,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      chatbotResponse = completion.choices[0].message.content || "I couldn't process your request.";
    } catch (openaiError) {
      console.warn("OpenAI API error in audio processing, using fallback:", openaiError.message);
      
      // Fallback: Use a simple speech-to-text approximation
      // In production, you'd use a free alternative like Web Speech API on client-side
      userMessage = "[Voice message received - transcription unavailable]";
      chatbotResponse = "I received your voice message, but transcription is temporarily unavailable. Please try typing your question instead, or please check your API quota and billing.";
    }

    res.json({
      success: true,
      transcribedText: userMessage,
      message: chatbotResponse,
    });
  } catch (error) {
    console.error("Audio processing error:", error);
    res.status(500).json({
      error: "Failed to process audio",
      details: error.message,
    });
  }
};
