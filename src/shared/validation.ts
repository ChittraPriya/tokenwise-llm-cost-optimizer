import { z } from 'zod';

export const providerSchema = z.enum([
  'openai',
  'anthropic',
  'google',
  'deepseek',
  'mistral',
  'groq',
]);

export const taskTypeSchema = z.enum([
  'chat',
  'classification',
  'summarization',
  'code',
  'rag',
  'agentic',
]);

export const qualityRequirementSchema = z.enum([
  'frontier',
  'balanced',
  'cheapest',
]);

export const workloadInputSchema = z.object({
  id: z.string().min(1, 'Workload ID is required'),
  name: z
    .string()
    .trim()
    .min(2, 'Workload name must be at least 2 characters')
    .max(80, 'Workload name must be 80 characters or fewer'),
  provider: providerSchema,
  modelId: z.string().min(1, 'Please select a model'),
  monthlyRequests: z
    .number()
    .int('Monthly requests must be a whole number')
    .min(1, 'Monthly requests must be at least 1')
    .max(1_000_000_000, 'Monthly requests exceeds maximum limit'),
  avgInputTokens: z
    .number()
    .int('Average input tokens must be a whole number')
    .min(1, 'Average input tokens must be at least 1')
    .max(2_000_000, 'Average input tokens cannot exceed 2,000,000'),
  avgOutputTokens: z
    .number()
    .int('Average output tokens must be a whole number')
    .min(1, 'Average output tokens must be at least 1')
    .max(200_000, 'Average output tokens cannot exceed 200,000'),
  taskType: taskTypeSchema,
  qualityRequirement: qualityRequirementSchema,
  repeatedPrefixPct: z
    .number()
    .min(0, 'Percentage cannot be negative')
    .max(100, 'Percentage cannot exceed 100%'),
  batchEligiblePct: z
    .number()
    .min(0, 'Percentage cannot be negative')
    .max(100, 'Percentage cannot exceed 100%'),
});

export const optimizeRequestSchema = z.object({
  reportName: z.string().trim().min(2).max(100).optional(),
  workloads: z
    .array(workloadInputSchema)
    .min(1, 'Add at least one workload to calculate optimization savings')
    .max(20, 'Maximum 20 workloads per report'),
});

export const analyzeIntakeRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(15, 'Please describe your AI workload in at least 15 characters')
    .max(4000, 'Description cannot exceed 4,000 characters'),
});
