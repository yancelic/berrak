import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

import { t } from '@/lib/i18n';
import { Button } from '@/lib/ui';

export function AudioPlayback({ uri }: { uri: string }) {
  const player = useAudioPlayer(uri);
  const status = useAudioPlayerStatus(player);

  const toggle = () => {
    if (status.playing) return player.pause();
    if (status.didJustFinish || status.currentTime >= status.duration) player.seekTo(0);
    player.play();
  };

  return (
    <Button
      label={status.playing ? t('audio.pause') : t('audio.play')}
      icon={status.playing ? 'pause' : 'play'}
      kind="secondary"
      onPress={toggle}
    />
  );
}
