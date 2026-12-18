import type { TaskType } from '../../types/index.ts';

export type Modality = 'text' | 'image' | 'audio' | 'video' | 'pdf';
export type ReasoningLevel = 'standard' | 'high' | 'deep' | 'unspecified';

export interface AnalyzedRequirements {
  applicationCategory: string;
  primaryTasks: TaskType[];
  complexity: 'low' | 'medium' | 'high';
  reasoningLevel: ReasoningLevel;
  inputModalities: Modality[];
  outputModalities: Modality[];
  minContextTokens: number | null;
  accuracyRequirement: 'standard' | 'high' | 'critical';
  needsToolCalling: boolean;
  needsStructuredOutput: boolean;
  clarificationQuestions: string[];
}

export function analyzeRequirements(description: string): AnalyzedRequirements {
  const lower = description.toLowerCase();
  const primaryTasks: TaskType[] = [];

  if (lower.includes('code') || lower.includes('python') || lower.includes('typescript')) {
    primaryTasks.push('Code Generation');
  }
  if (lower.includes('summar')) {
    primaryTasks.push('Summarization');
  }
  if (lower.includes('classif') || lower.includes('tag')) {
    primaryTasks.push('Classification');
  }
  if (lower.includes('extract') || lower.includes('parse')) {
    primaryTasks.push('Extraction');
  }
  if (lower.includes('chat') || lower.includes('support') || lower.includes('assistant')) {
    primaryTasks.push('Chat');
  }
  if (primaryTasks.length === 0) {
    primaryTasks.push('Other');
  }

  const inputModalities: Modality[] = ['text'];
  if (lower.includes('image') || lower.includes('scan') || lower.includes('vision')) {
    inputModalities.push('image');
  }
  if (lower.includes('pdf') || lower.includes('document')) {
    inputModalities.push('pdf');
  }
  if (lower.includes('audio') || lower.includes('voice') || lower.includes('speech')) {
    inputModalities.push('audio');
  }
  if (lower.includes('video')) {
    inputModalities.push('video');
  }

  const deepReasoning =
    lower.includes('deep reasoning') ||
    lower.includes('legal') ||
    lower.includes('medical') ||
    lower.includes('case law') ||
    lower.includes('complex');

  const highAccuracy =
    deepReasoning ||
    lower.includes('highly accurate') ||
    lower.includes('high accuracy') ||
    lower.includes('critical');

  let minContextTokens: number | null = null;
  if (lower.includes('200k') || lower.includes('lengthy') || lower.includes('long document')) {
    minContextTokens = 200000;
  } else if (lower.includes('1m') || lower.includes('million')) {
    minContextTokens = 1000000;
  }

  const clarificationQuestions: string[] = [];
  if (description.trim().length < 25) {
    clarificationQuestions.push(
      'Please describe your primary task, expected document length, and accuracy needs.'
    );
  }

  return {
    applicationCategory: deepReasoning ? 'Specialized Domain Assistant' : 'General AI Application',
    primaryTasks,
    complexity: deepReasoning ? 'high' : primaryTasks.length > 1 ? 'medium' : 'low',
    reasoningLevel: deepReasoning ? 'deep' : highAccuracy ? 'high' : 'standard',
    inputModalities,
    outputModalities: ['text'],
    minContextTokens,
    accuracyRequirement: highAccuracy ? 'critical' : 'standard',
    needsToolCalling:
      lower.includes('tool') || lower.includes('function') || lower.includes('agent'),
    needsStructuredOutput: lower.includes('json') || lower.includes('structured'),
    clarificationQuestions,
  };
}
