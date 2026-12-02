import { render, screen } from '@testing-library/react-native';

import { NightStrip } from './night-strip';

// shortcut: Reanimated 4's own Jest mock fails to load here; stub just what NightStrip uses.
jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factories cannot use imports
  const { View } = require('react-native');
  const value = (v: unknown) => ({ get: () => v, set: () => {} });
  const id = (x: unknown) => x;
  return {
    __esModule: true,
    default: { View },
    Easing: { out: id, cubic: id },
    ReduceMotion: { System: 'system' },
    useSharedValue: value,
    useAnimatedStyle: (f: () => object) => f(),
    withDelay: (_: number, a: unknown) => a,
    withRepeat: id,
    withSequence: id,
    withTiming: id,
  };
});

it('renders one labelled mark per night', async () => {
  await render(
    <NightStrip
      glowLast
      nights={[
        { date: '2026-11-30', recorded: false, lucid: false },
        { date: '2026-12-01', recorded: true, lucid: true },
      ]}
    />,
  );
  expect(screen.getAllByLabelText(/:/)).toHaveLength(2);
});
