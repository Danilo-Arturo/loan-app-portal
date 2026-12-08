import { Router } from "express";
import multer from "multer";

import { DocumentController } from "../controllers/document.controller.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, callback) => {

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(new Error("Unsupported file type"));
    }

    callback(null, true);
  }
});

export function createDocumentRoutes(
  controller: DocumentController
) {

  router.post("/", upload.single("file"), controller.upload);

  router.get(
    "/:id/download",
    controller.download
  );

  router.get(
    "/:id",
    controller.findById
  );

  router.delete(
    "/:id",
    controller.delete
  );

  router.get(
    "/applications/:applicationId",
    controller.findByApplicationId
  );

  return router;
}