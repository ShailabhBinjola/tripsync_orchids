
'use server';

import { analyzeCommentSentiment } from '@/ai/flows/analyze-comment-sentiment';

export async function submitComment(comment: string) {
  try {
    const sentiment = await analyzeCommentSentiment({ comment });
    return { success: true, sentiment };
  } catch (error) {
    console.error('Error analyzing sentiment:', error);
    return { success: false, error: 'Failed to analyze comment sentiment.' };
  }
}
