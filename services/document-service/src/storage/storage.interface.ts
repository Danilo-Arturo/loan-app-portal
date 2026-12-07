export interface StorageProvider {
  //Saves a file to the storage provider with the specified key. 
  //The file is provided as a Buffer. 
  //Returns a Promise that resolves when the file is successfully saved.
  //The return is a Promise<void>, indicating that the function does not return any value upon successful completion.
  //It simply indicates that the save operation has been completed.  
  save(key: string, file: Buffer): Promise<void>;

  //The return is a Promise<Buffer>, indicating that the function returns a Buffer containing the file data upon successful completion.
  read(key: string): Promise<Buffer>;

  delete(key: string): Promise<void>;
}