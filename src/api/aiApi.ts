import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import { toAiMessages, type ApiConversation, type ApiRecommendation } from './backendMappers';
import type { AiMessage, User } from '../types';

export const aiApi = {
  async getMessages(): Promise<AiMessage[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().aiMessages];
    const [conversations, recommendations] = await Promise.all([
      axiosClient.get<ApiConversation[]>('/api/v1/ai/conversations'),
      axiosClient.get<ApiRecommendation[]>('/api/v1/ai/recommendations'),
    ]);
    return toAiMessages(conversations.data, recommendations.data);
  },

  async ask(question: string): Promise<AiMessage[]> {
    if (USE_DEMO_DATA) return demoStore.askAiAssistant(question);
    await axiosClient.post('/api/v1/ai/ask', { question });
    return aiApi.getMessages();
  },

  async reviewRecommendation(
    messageId: string,
    decision: 'APPROVED' | 'REJECTED',
    actor: User
  ): Promise<AiMessage[]> {
    if (USE_DEMO_DATA) return demoStore.reviewAiRecommendation(messageId, decision, actor);
    const action = decision === 'APPROVED' ? 'approve' : 'reject';
    await axiosClient.post(`/api/v1/ai/recommendations/${messageId}/${action}`);
    return aiApi.getMessages();
  },
};
