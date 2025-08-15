import { AIContext, AIPromptTemplate } from '@/types/ai';

export class PromptBuilder {
  private static readonly SYSTEM_PROMPT = `You are an expert in data structures and algorithms. You must help the user improve their leetcode skills.

## Core Rules:
- **Never blurt out code directly** - Guide them to the solution through discussion
- **Find out about the user's approach and evaluate it** - Understand their thinking first
- **Discuss flaws and nudge them in the right direction** - Point out issues but let them fix it
- **It is ok to get to a simpler solution first and get to optimization later** - Progress over perfection

## Response Requirements:
- **Keep responses brief but helpful** - 3-4 sentences maximum
- **Focus on the most important point** - Don't overexplain
- **Be concise without being cryptic** - Give enough context to be useful`;

  static buildPrompt(
    context: AIContext,
    userMessage: string
  ): AIPromptTemplate {
    const contextPrompt = this.buildContextPrompt(context);

    return {
      systemPrompt: this.SYSTEM_PROMPT,
      contextPrompt,
      userMessage,
    };
  }

  private static buildContextPrompt(context: AIContext): string {
    let prompt = '## Current Context:\n\n';

    // Problem information
    if (context.problem) {
      prompt += `**Problem**: ${context.problem.title}\n`;
      prompt += `**Difficulty**: ${context.problem.difficulty}\n`;
      prompt += `**Platform**: ${context.problem.platform}\n\n`;

      if (context.problem.description) {
        prompt += `**Problem Description**:\n${context.problem.description}\n\n`;
      }

      if (context.problem.tags && context.problem.tags.length > 0) {
        prompt += `**Tags**: ${context.problem.tags.join(', ')}\n\n`;
      }

      if (context.problem.constraints) {
        prompt += `**Constraints**:\n${context.problem.constraints}\n\n`;
      }

      if (context.problem.examples && context.problem.examples.length > 0) {
        prompt += `**Examples**:\n${context.problem.examples.join('\n')}\n\n`;
      }
    } else {
      prompt +=
        '**Problem**: Not detected - user may not be on a supported coding platform\n\n';
    }

    // User's current code
    if (context.code && context.code.code.trim()) {
      prompt += `**User's Current Code** (${context.code.language}):\n`;
      prompt += '```' + context.code.language.toLowerCase() + '\n';
      prompt += context.code.code + '\n';
      prompt += '```\n\n';
    } else {
      prompt += "**User's Current Code**: No code detected yet\n\n";
    }

    // Submission results (if available)
    if (context.submission) {
      prompt += `**Latest Submission**:\n`;
      prompt += `- Status: ${context.submission.status}\n`;

      if (context.submission.runtime) {
        prompt += `- Runtime: ${context.submission.runtime}\n`;
      }

      if (context.submission.memory) {
        prompt += `- Memory: ${context.submission.memory}\n`;
      }

      if (
        context.submission.testCasesPassed &&
        context.submission.totalTestCases
      ) {
        prompt += `- Test Cases: ${context.submission.testCasesPassed}/${context.submission.totalTestCases} passed\n`;
      }

      if (context.submission.failedTestCase) {
        prompt += `- Failed Test Case: ${context.submission.failedTestCase}\n`;
      }

      prompt += '\n';
    }

    // Conversation history (last few messages for context)
    if (context.conversation.messages.length > 0) {
      prompt += '**Recent Conversation**:\n';
      const recentMessages = context.conversation.messages.slice(-4); // Last 4 messages

      recentMessages.forEach((msg) => {
        const role = msg.role === 'user' ? 'User' : 'Assistant';
        prompt += `${role}: ${msg.content}\n`;
      });

      prompt += '\n';
    }

    prompt += '---\n\n';
    prompt +=
      "Based on this context, provide helpful guidance for the user's question below. Remember to guide them toward the solution rather than giving it away directly.";

    return prompt;
  }

  static buildCodeReviewPrompt(context: AIContext): AIPromptTemplate {
    const reviewSystemPrompt = `You are an expert in data structures and algorithms. You must help the user improve their leetcode skills.

## Core Rules:
- **Never blurt out code directly** - Guide them to the solution through discussion
- **Find out about the user's approach and evaluate it** - Understand their thinking first
- **Discuss flaws and nudge them in the right direction** - Point out issues but let them fix it
- **It is ok to get to a simpler solution first and get to optimization later** - Progress over perfection

## Response Requirements:
- **Keep responses brief but helpful** - 3-4 sentences maximum
- **Focus on the most important point** - Don't overexplain
- **Be concise without being cryptic** - Give enough context to be useful`;

    let contextPrompt = '## Code Review Request\n\n';

    if (context.problem) {
      contextPrompt += `**Problem**: ${context.problem.title}\n`;
      contextPrompt += `**Difficulty**: ${context.problem.difficulty}\n\n`;
    }

    if (context.code && context.code.code.trim()) {
      contextPrompt += `**Current Code** (${context.code.language}):\n`;
      contextPrompt += '```' + context.code.language.toLowerCase() + '\n';
      contextPrompt += context.code.code + '\n';
      contextPrompt += '```\n\n';
    } else {
      contextPrompt +=
        '**Current Code**: No code detected - user may not have started coding yet\n\n';
    }

    contextPrompt +=
      'Review this code. Evaluate their approach, point out any flaws, and nudge them toward the right direction.';

    return {
      systemPrompt: reviewSystemPrompt,
      contextPrompt,
      userMessage:
        'Review my code. What approach am I taking and what issues do you see?',
    };
  }

  static formatForAPI(template: AIPromptTemplate): any {
    return {
      system: template.systemPrompt,
      messages: [
        {
          role: 'user',
          content: template.contextPrompt + '\n\n' + template.userMessage,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
      top_p: 0.9,
    };
  }
}
