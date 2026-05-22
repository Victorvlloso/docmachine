export interface DocData {
  docType: "certificate" | "declaration";
  orientation: "landscape" | "portrait";
  subject: string;
  bodyText: string;
  recipientName: string;
  recipientId: string;
  courseName: string;
  dateMode: "auto" | "manual" | "hidden";
  customDate: string;
  signerName: string;
  signerRole: string;
  signatureUrl: string | null;
  signatureScale: number;
  exportFormat: "pdf" | "png" | "jpg";
  exportQuality: 150 | 300;
}
