
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { moderateContent } from '@/ai/flows/moderate-content';
import { suggestLine } from '@/ai/flows/suggest-line';
import { addLine } from './data';
import type { Line, User, Novel, AddLineState } from '@/types';

const addLineSchema = z.object({
  line: z.string().min(10, 'Line must be at least 10 characters long.').max(280, 'Line must be no more than 280 characters.'),
  userId: z.string(),
  userName: z.string(),
});

export async function addLineAction(
  formData: FormData
): Promise<AddLineState> {
  const validatedFields = addLineSchema.safeParse({
    line: formData.get('line'),
    userId: formData.get('userId'),
    userName: formData.get('userName'),
  });
  
  if (!validatedFields.success) {
    return {
      success: false,
      error: validatedFields.error.flatten().fieldErrors.line?.[0] || 'Invalid input.',
    };
  }

  const { line, userId, userName } = validatedFields.data;

  if (!userId) {
    return {
      success: false,
      error: 'You must be logged in to add a line.',
    };
  }

  const author: User = { id: userId, name: userName };
  const lineToAdd = formData.get('confirmedLine') as string || line;

  try {
    if (!formData.get('confirmedLine')) {
      const moderationResult = await moderateContent({ text: lineToAdd });
      if (!moderationResult.isSafe) {
        return {
          success: false,
          error: moderationResult.reason || 'This line was deemed inappropriate. Please revise it.',
        };
      }

      if (moderationResult.correctedText && moderationResult.correctedText !== lineToAdd) {
        return {
          success: true,
          requiresConfirmation: true,
          correctedText: moderationResult.correctedText,
          originalText: line,
        };
      }
    }

    const newLine = await addLine({
        text: lineToAdd,
        userId: userId,
        timestamp: new Date().toISOString(),
    }, author);

    revalidatePath('/');
    revalidatePath(`/profile/${userId}`);

    return { 
        success: true, 
        line: newLine
    };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return {
      success: false,
      error: errorMessage,
    };
  }
}

type SuggestLineState = {
    success: boolean;
    suggestion?: string;
    error?: string;
}

export async function suggestLineAction(novel: Novel): Promise<SuggestLineState> {
    try {
        const novelSoFar = novel.slice(-10).map(line => line.text).join('\n');
        const result = await suggestLine({ novelSoFar });
        return {
            success: true,
            suggestion: result.suggestion,
        };
    } catch (error) {
        console.error(error);
        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
        return {
            success: false,
            error: errorMessage,
        };
    }
}
