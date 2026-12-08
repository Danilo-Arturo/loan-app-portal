import { randomUUID } from "node:crypto";
import { Multer } from "multer";
import { Document, DocumentType } from "../types/document.js";
import { DocumentRepository } from "../repositories/document.repository.js";
import { StorageProvider } from "../storage/storage.interface.js";

export class DocumentService {

  // The constructor allows for dependency injection of the DocumentRepository and StorageProvider instances.
  // Can DocumentRepository be used with dependency injection if it's not an interface? Yes, DocumentRepository can be used with dependency injection even if it's not an interface.
  // Dependency injection is a design pattern that allows for the decoupling of components by providing their dependencies from the outside rather than creating them internally. In this case, DocumentRepository is a concrete class, but it can still be injected into the DocumentService constructor as a dependency.
  // This allows for greater flexibility and testability, as different implementations of DocumentRepository can be provided if needed, or mock instances can be used for testing purposes.
  // StorageProvider is more flexible because it is an interface, allowing for different storage implementations (e.g., local storage, cloud storage) to be injected into the DocumentService without changing its code.
    constructor(
    private readonly repository: DocumentRepository,
    private readonly storage: StorageProvider
  ) {}

  async findById(id: string): Promise<Document | undefined> {

    return this.repository.findById(id);
  }

  async findByApplicationId(
    applicationId: string
  ): Promise<Document[]> {

    return this.repository.findByApplicationId(applicationId);
  }

  async upload(
    applicationId: string,
    documentType: DocumentType,
    file: Express.Multer.File
  ): Promise<Document> {

    const id = `DOC-${randomUUID()}`;

    const document: Document = {
      id,
      applicationId,
      documentType,
      fileName: file.originalname,
      contentType: file.mimetype,
      fileSize: file.size,
      storageKey: id,
      uploadedAt: new Date().toISOString()
    };

    // Store the actual file first.
    await this.storage.save(document.storageKey, file.buffer);

    try {

      // Store its metadata second.
      await this.repository.create(document);

      return document;

    } catch (error) {

      // Clean up the file if metadata creation fails.
      await this.storage.delete(document.storageKey);

      throw error;
    }
  }

  async download(id: string): Promise<{
    document: Document;
    file: Buffer;
  } | undefined> {

    const document = await this.repository.findById(id);

    if (!document) {
      return undefined;
    }

    const file = await this.storage.read(document.storageKey);

    return {
      document,
      file
    };
  }

  async delete(id: string): Promise<boolean> {

    const document = await this.repository.findById(id);

    if (!document) {
      return false;
    }

    // Delete the physical file.
    await this.storage.delete(document.storageKey);

    // Delete the associated metadata.
    await this.repository.delete(id);

    return true;
  }
}