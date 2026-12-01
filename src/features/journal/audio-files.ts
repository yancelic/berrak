import { Directory, File, Paths } from 'expo-file-system';

/** Moves a fresh recording out of the temporary cache into the app's own audio folder. */
export async function persistAudio(tempUri: string): Promise<string> {
  const dir = new Directory(Paths.document, 'audio');
  dir.create({ intermediates: true, idempotent: true });
  const file = new File(tempUri);
  const target = new File(dir, `${Date.now()}.${tempUri.split('.').pop() ?? 'm4a'}`);
  await file.move(target);
  return target.uri;
}

/** Best effort: a file that is already gone needs no deleting. */
export function deleteAudio(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    console.warn('Deleting an audio file failed');
  }
}
