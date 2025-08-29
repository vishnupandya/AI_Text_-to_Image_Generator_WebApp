// server.js
import express from "express";
import cors from "cors";
import "dotenv/config"
import connectDB from "./config/mongodb.js";
import userRouter from "./routes/userRoute.js";
import imageRouter from "./routes/imageRoute.js";

const app = express();
const PORT = process.env.PORT || 4000

// Middleware
app.use(cors());
app.use(express.json());


//Database Connection
await connectDB();


// Routes
app.use('/api/user' , userRouter);
app.use('/api/image' , imageRouter);

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
