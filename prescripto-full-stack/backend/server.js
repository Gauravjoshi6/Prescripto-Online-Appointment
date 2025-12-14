import http from 'http'
import express from "express"
import cors from 'cors'
import 'dotenv/config'
import connectDB from "./config/mongodb.js"
import connectCloudinary from "./config/cloudinary.js"
import userRouter from "./routes/userRoute.js"
import doctorRouter from "./routes/doctorRoute.js"
import adminRouter from "./routes/adminRoute.js"
import chatbotRouter from "./routes/chatbotRoute.js"

const app = express()
const DEFAULT_PORT = Number(process.env.PORT) || 4000

connectDB()
connectCloudinary()

app.use(express.json())
app.use(cors({ origin: "http://localhost:5173", credentials: true }))

app.use("/api/user", userRouter)
app.use("/api/admin", adminRouter)
app.use("/api/doctor", doctorRouter)
app.use("/api/chatbot", chatbotRouter)

app.get("/", (req, res) => res.send("API Working"))

function startServer(port) {
  const server = http.createServer(app)
  server.listen(port, () => console.log(`Server started on PORT:${port}`))
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} in use, trying port ${port + 1}...`)
      setTimeout(() => startServer(port + 1), 500)
    } else {
      console.error('Server error:', err)
      process.exit(1)
    }
  })
}

startServer(DEFAULT_PORT)