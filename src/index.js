import mongoose from "mongoose";
import { createServer } from "node:http";
import app from "./app.js";
import { config } from "./config/index.js";
import { initSocketServer } from "./services/socket.service.js";

const startServer = async () => {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log("MongoDB connected");

    const server = createServer(app);
    initSocketServer(server);

    server.listen(config.port, () => {
      console.log(`Server running on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error.message);
  }
};

startServer();
