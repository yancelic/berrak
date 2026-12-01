import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { t } from '@/lib/i18n';
import { colors, font, space } from '@/lib/theme';
import { Button } from '@/lib/ui';

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

type Props = { autoStart: boolean; onRecorded: (uri: string) => void };

export function VoiceRecorder({ autoStart, onRecorded }: Props) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 500);
  const [denied, setDenied] = useState(false);

  async function start() {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) return setDenied(true);
    setDenied(false);
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  }

  async function stop() {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });
    if (recorder.uri) onRecorded(recorder.uri);
  }

  // Only on mount: the home button promises one tap to start recording.
  // start() sets state only after awaiting the permission prompt, never synchronously.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (autoStart) start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={{ gap: space.sm }}>
      {state.isRecording ? (
        <>
          <Text style={{ ...font.title, color: colors.accent }} accessibilityLiveRegion="polite">
            {t('voice.recording', { time: clock(state.durationMillis) })}
          </Text>
          <Button label={t('voice.stop')} icon="stop" onPress={stop} />
        </>
      ) : (
        <Button label={t('voice.start')} icon="mic-outline" kind="secondary" onPress={start} />
      )}
      {denied && <Text style={{ ...font.body, color: colors.accent }}>{t('voice.denied')}</Text>}
    </View>
  );
}
