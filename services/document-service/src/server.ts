import express, { NextFunction, Request, Response } from "express";
import multer from "multer";

import { DocumentRepository } from "./repositories/document.repository.js";
import { LocalStorage } from "./storage/local.storage.js";
import { DocumentService } from "./services/document.service.js";
import { DocumentController } from "./controllers/document.controller.js";
import { createDocumentRoutes } from "./routes/document.routes.js";

// Dependencies
const repository = new DocumentRepository();
const storage = new LocalStorage();

// Service
const documentService = new DocumentService(
  repository,
  storage
);

// Controller
const documentController = new DocumentController(
  documentService
);

// Express
const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    service: "document-service"
  });
});

app.use(
  "/documents",
  createDocumentRoutes(documentController)
);

// Error handling
app.use((
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message: error.message
    });
  }

  if (error.message === "Unsupported file type") {
    return res.status(400).json({
      message: error.message
    });
  }

  console.error(error);

  return res.status(500).json({
    message: "Internal server error"
  });
});

const PORT = 4003;

app.listen(PORT, () => {
  console.log(`Document service running on port ${PORT}`);
});