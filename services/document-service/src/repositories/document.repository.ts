import { Document } from "../types/document.js";

import {
  readFile,
  writeFile,
  rename,
  mkdir
} from "node:fs/promises";

import path from "node:path";
import { randomUUID } from "node:crypto";

export class DocumentRepository {

    // The filePath is set to the absolute path of the "documents.json" file located in the "src/data" directory of the current working directory.
    // This file is used to store and retrieve document data in JSON format.
    // The use of path.resolve ensures that the file path is constructed correctly across different operating systems.  
    // process.cwd() is used in path.resolve to get the current working directory of the Node.js process, which is typically the root of the project.
    // The root of the project is where the package.json file is located, and it serves as the base directory for resolving relative paths.
    // In this case process.cwd() returns /document-service, so the filePath will be /document-service/src/data/documents.json.
  private readonly filePath = path.resolve(
    process.cwd(),
    "src/data/documents.json"
  );

  async findAll(): Promise<Document[]> {

    console.log("Current working directory:", process.cwd());
    console.log("Document file path:", this.filePath);

    try {
      const data = await readFile(this.filePath, "utf-8");

      return JSON.parse(data) as Document[];

    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return [];
      }

      throw error;
    }
  }

  async findById(id: string): Promise<Document | undefined> {

    const documents = await this.findAll();

    return documents.find(document => document.id === id);
  }

  async findByApplicationId(
    applicationId: string
  ): Promise<Document[]> {

    const documents = await this.findAll();

    return documents.filter(
      document => document.applicationId === applicationId
    );
  }

  async create(document: Document): Promise<Document> {

    const documents = await this.findAll();

    documents.push(document);

    await this.saveAll(documents);

    return document;
  }

  async delete(id: string): Promise<void> {

    const documents = await this.findAll();

    const updatedDocuments = documents.filter(
      document => document.id !== id
    );

    await this.saveAll(updatedDocuments);
  }

  private async saveAll(documents: Document[]): Promise<void> {

    await mkdir(path.dirname(this.filePath), {
      recursive: true
    });

    const temporaryPath = `${this.filePath}.${randomUUID()}.tmp`;

    await writeFile(
      temporaryPath,
      JSON.stringify(documents, null, 2)
    );

    await rename(temporaryPath, this.filePath);
  }
}