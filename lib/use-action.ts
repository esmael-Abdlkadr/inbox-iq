'use client';

import { useState } from 'react';
import { toast } from 'sonner';

export function useAction(action: () => Promise<void>) {
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }
  return { busy, run };
}
