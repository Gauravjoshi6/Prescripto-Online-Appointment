import React, { useEffect } from 'react'
import chatbot from '../assets/chatbot.jpg'
import { useNavigate } from 'react-router-dom'

function Ai() {

  const navigate = useNavigate()

  // 🔊 Text to Speech
  function speak(message) {
    const utterance = new SpeechSynthesisUtterance(message)
    utterance.rate = 1
    utterance.pitch = 1
    utterance.lang = "en-IN"
    window.speechSynthesis.speak(utterance)
  }

  // 🎤 Speech Recognition
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition

  let recognition

  if (SpeechRecognition) {
    recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.lang = 'en-IN'
  }

  useEffect(() => {
    if (!recognition) {
      console.log("Speech Recognition not supported")
      return
    }

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript.toLowerCase()
      console.log("User said:", transcript)

      // 🧠 COMMAND LOGIC
      if (
        transcript.includes("open home") ||
        transcript.includes("go to home")
      ) {
        speak("Opening home page")
        navigate("/")
      }

      else if (transcript.includes("open login")) {
        speak("Opening login page")
        navigate("/login")
      }

      else if (transcript.includes("open about")) {
        speak("Opening about page")
        navigate("/about")
      }
      else if (transcript.includes("open contact")) {
        speak("Opening contact page")
        navigate("/contact")
      }
      else if (transcript.includes("open doctors")) {
        speak("Opening doctors page")
        navigate("/doctors")
      }
      else if (transcript.includes("open profile")) {
        speak("Opening profile page")
        navigate("/my-profile")
      }
    // 

    else if (transcript.includes("open my appointments")) {
        speak("Opening my appointments page")
        navigate("/my-appointments")
      }
      else {
        speak("Sorry, I did not understand the command")
      }
    }

    recognition.onerror = (err) => {
      console.log("Speech error:", err)
    }

  }, [navigate])

  return (
    <div
      className="fixed lg:bottom-[20px] md:bottom-[40px] bottom-[80px] left-[2%] z-50"
      onClick={() => {
        speak("I am listening")
        recognition.start()
      }}
    >
      <img
        src={chatbot}
        className="w-[100px] cursor-pointer rounded-full shadow-lg"
        alt="AI Chatbot"
      />
    </div>
  )
}

export default Ai
