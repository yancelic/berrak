import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { Dream } from '@/db/dreams';

/** JSON export of every dream. Audio stays on the phone: only whether a recording exists is noted. */
export function buildExport(dreams: Dream[], now: Date): string {
  return JSON.stringify(
    {
      app: 'berrak',
      version: 1,
      exportedAt: now.toISOString(),
      dreams: dreams.map(({ audioUri, ...d }) => ({ ...d, hasRecording: audioUri !== null })),
    },
    null,
    2,
  );
}

/** Writes the export to the cache and opens the share sheet; the user picks where it goes. */
export async function shareExport(dreams: Dream[]): Promise<void> {
  const now = new Date();
  const file = new File(Paths.cache, `berrak-${now.toISOString().slice(0, 10)}.json`);
  file.create({ overwrite: true });
  await file.write(buildExport(dreams, now));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}
