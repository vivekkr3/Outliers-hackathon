import api from './api';

export const documentService = {
  async uploadDocument(applicationId, documentType, file, onUploadProgress) {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentType', documentType);

    const response = await api.post(`/applications/${applicationId}/documents`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onUploadProgress(percentCompleted);
        }
      }
    });

    return response.data;
  },

  async getDocuments(applicationId) {
    const response = await api.get(`/applications/${applicationId}/documents`);
    return response.data;
  },

  async getDownloadUrl(applicationId, documentId) {
    const response = await api.get(`/applications/${applicationId}/documents/${documentId}/download`);
    return response.data;
  },

  async deleteDocument(applicationId, documentId) {
    const response = await api.delete(`/applications/${applicationId}/documents/${documentId}`);
    return response.data;
  }
};
