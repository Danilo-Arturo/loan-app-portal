import { StorageProvider } from "./storage.interface.js";

import {
  mkdir,
  writeFile,
  readFile,
  unlink,
  rmdir
} from "node:fs/promises";

import path from "node:path";

export class LocalStorage implements StorageProvider {
  private readonly rootDirectory = path.resolve(
    process.cwd(),
    "uploads"
  );

  private getFilePath(key: string): string {

    const filePath = path.resolve(this.rootDirectory, key);

    console.log("Root directory:", this.rootDirectory);
    console.log("File path:", filePath);

    if (!filePath.startsWith(this.rootDirectory + path.sep)) {
      throw new Error("Invalid storage key");
    }

    return filePath;
  }

  async save(key: string, file: Buffer): Promise<void> {

    // Ensure the root directory exists before saving the file.
    // Otherwise, the writeFile operation will fail if the directory does not exist.
    await mkdir(this.rootDirectory, { recursive: true });

    // Creates a file path by combining the root directory and the provided key.
    // This ensures that the file is saved in the correct location within the local storage.
    // Why not just save files in src/storage/uploads?
    // Because the root directory is set to "uploads" in the current working directory, which is typically the project root.
    // This allows for a more flexible and configurable storage location, and it avoids cluttering the source code directory with uploaded files.
    const filePath = this.getFilePath(key);

    await writeFile(filePath, file);
  }

  async read(key: string): Promise<Buffer> {

    const filePath = this.getFilePath(key);

    //What does it mean to read the contents of a file as a Buffer?
    //Reading the contents of a file as a Buffer means that the data from the file is read into memory as a binary representation, rather than as a string or other data type.
    //A Buffer is a raw binary data structure that can hold any type of data, including text, images, audio, and more.
    //This allows for efficient handling of binary data, especially when dealing with files that may contain non-textual content.
    
    //Why use await here?
    //Using await here allows the function to pause execution until the readFile operation is complete, ensuring that the file's contents are fully read before proceeding.
    //This is important for maintaining data integrity and preventing potential issues that could arise from trying to access the file's contents before they are fully available.
    return await readFile(filePath);
  }

  async delete(key: string): Promise<void> {

    const filePath = this.getFilePath(key);

    //Does the unlink function delete the file and folder from the file system?
    //The unlink function deletes the file specified by the filePath from the file system.
    //However, it does not delete the folder containing the file.
    //If you want to delete the folder as well, you would need to use a different function, such as rmdir or rm, depending on your needs.
    await unlink(filePath);

    //Is it best practice to have two await statements in a row like this?
    
    await rmdir(filePath).catch((err) => {
      if (err.code !== "ENOENT") {
        throw err;
      }
    });
  }
}