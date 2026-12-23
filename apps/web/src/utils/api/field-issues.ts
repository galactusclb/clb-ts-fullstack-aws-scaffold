import z from 'zod';

import { FieldIssue, fieldIssueSchema } from '@/models/api-response.schema';

import { ApiError } from './api-error';

export function fieldIssuesFrom(error: unknown): FieldIssue[] {
    if (!(error instanceof ApiError)) return [];
    const parsed = z.array(fieldIssueSchema).safeParse(error.details);
    return parsed.success ? parsed.data : [];
}
