import api from './api';

export const aiService = {
  async getGuidance(context) {
    const response = await api.post('/guidance', context);
    return response.data;
  },

  async chat(applicationId, message, context = {}) {
    const response = await api.post('/ai/chat', {
      applicationId,
      message,
      context
    });
    return response.data;
  }
};
