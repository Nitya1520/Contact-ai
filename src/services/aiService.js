import axiosInstance from '../api/axios';

const aiService = {
  getChatSessions: async () => {
    const response = await axiosInstance.get('/api/chat/sessions/');
    return response.data;
  },

  createChatSession: async (title = 'New Conversation') => {
    const response = await axiosInstance.post('/api/chat/sessions/', { title });
    return response.data;
  },

  deleteChatSession: async (id) => {
    const response = await axiosInstance.delete(`/api/chat/sessions/${id}/`);
    return response.data;
  },

  getChatMessages: async (sessionId) => {
    const response = await axiosInstance.get(`/api/chat/messages/${sessionId}/`);
    return response.data;
  },

  sendMessage: async (message, sessionId = null) => {
    const payload = {
      message,
      session_id: sessionId
    };
    const response = await axiosInstance.post('/api/chat/', payload);
    return response.data; // Returns { session_id, session_title, message, contacts }
  }
};

export default aiService;
