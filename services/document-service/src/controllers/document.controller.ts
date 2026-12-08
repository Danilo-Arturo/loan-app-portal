import { Request, Response, NextFunction } from "express";

import { DocumentService } from "../services/document.service.js";

export class DocumentController {

  constructor(
    private readonly documentService: DocumentService
  ) {}

  upload = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    try {

      const { applicationId, documentType } = req.body;

      if (!applicationId || !documentType || !req.file) {
        return res.status(400).json({
          message: "applicationId, documentType, and file are required"
        });
      }

      const document = await this.documentService.upload(
        applicationId,
        documentType,
        req.file
      );

      return res.status(201).json(document);

    } catch (error) {
      next(error);
    }
  };

  findById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    try {

      const document = await this.documentService.findById(
        req.params.id as string
      );

      if (!document) {
        return res.status(404).json({
          message: "Document not found"
        });
      }

      return res.json(document);

    } catch (error) {
      next(error);
    }
  };

  findByApplicationId = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    try {

      const documents = await this.documentService.findByApplicationId(
        req.params.applicationId as string
      );

      return res.json(documents);

    } catch (error) {
      next(error);
    }
  };

  download = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    try {

      const result = await this.documentService.download(
        req.params.id as string
      );

      if (!result) {
        return res.status(404).json({
          message: "Document not found"
        });
      }

      res.type(result.document.contentType);

      return res.attachment(result.document.fileName).send(
        result.file
      );

    } catch (error) {
      next(error);
    }
  };

  delete = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    try {

      const deleted = await this.documentService.delete(
        req.params.id as string
      );

      if (!deleted) {
        return res.status(404).json({
          message: "Document not found"
        });
      }

      return res.status(204).send();

    } catch (error) {
      next(error);
    }
  };
}