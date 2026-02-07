import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import type { AiMessage, User } from '../types';

export const aiApi = {
  async getMessages(): Promise<AiMessage[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().aiMessages];
    const { data } = await axiosClient.get<AiMessage[]>('/api/v1/ai/conversations');
    return data;
  },

  async ask(question: string): Promise<AiMessage[]> {
    if (USE_DEMO_DATA) return demoStore.askAiAssistant(question);
    const { data } = await axiosClient.post<AiMessage[]>('/api/v1/ai/ask', { question });
    return data;
  },

  async reviewRecommendation(
    messageId: string,
    decision: 'APPROVED' | 'REJECTED',
    actor: User
  ): Promise<AiMessage[]> {
    if (USE_DEMO_DATA) return demoStore.reviewAiRecommendation(messageId, decision, actor);
    const action = decision === 'APPROVED' ? 'approve' : 'reject';
    const { data } = await axiosClient.post<AiMessage[]>(
      `/api/v1/ai/recommendations/${messageId}/${action}`
    );
    return data;
  },
};
