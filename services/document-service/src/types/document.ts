export type DocumentType =
  | "TAX_RETURN"
  | "BALANCE_SHEET"
  | "FARM_OPERATING_PLAN"
  | "OTHER";

export interface Document {
  id: string;
  applicationId: string;
  documentType: DocumentType;
  fileName: string;
  contentType: string;
  fileSize: number; // in bytes
  storageKey: string;
  uploadedAt: string;
}