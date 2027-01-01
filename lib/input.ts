import 'server-only';
import { z } from 'zod';
import { HttpError } from '@/lib/http';

export async function readInput<Schema extends z.ZodType>(request: Request, schema: Schema): Promise<z.infer<Schema>> {
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) throw new HttpError(422, input.error.issues[0].message);
  return input.data;
}

export const category = z.enum(['CRM', 'CS', 'Spam']);
