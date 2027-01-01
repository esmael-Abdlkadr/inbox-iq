import { toast } from 'sonner';

export async function shareOrCopy(text: string): Promise<void> {
  const isPhone = window.matchMedia('(pointer: coarse)').matches;
  if (isPhone && navigator.share) {
    await navigator.share({ text }).catch(() => undefined);
    return;
  }
  await navigator.clipboard.writeText(text);
  toast('Copied. Paste it anywhere.');
}
