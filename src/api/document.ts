// api/document.ts
// thtis is just test sample for how to structure api calls
import api from './axiosConfig';
import { Document, DocumentUploadResponse } from '@/types/document';

export const documentApi = {
  uploadDocument: async (file: File): Promise<DocumentUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post<DocumentUploadResponse>('/v1/document/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getDocument: async (id: string): Promise<Document> => {
    const response = await api.get<Document>(`/v1/document/${id}`);
    return response.data;
  }
};