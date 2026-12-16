import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Body, Button, Card, Heading, IconBadge, ProgressBar, Screen, Title } from '../src/ui/components';
import { FadeIn } from '../src/ui/FadeIn';
import { radius, space, type } from '../src/theme/tokens';
import { useColors } from '../src/theme/colors';
import { useAppData } from '../src/storage/DataProvider';
import { confirm } from '../src/ui/dialog';
import { goBack } from '../src/ui/goBack';
import { useCurrentDate } from '../src/ui/useCurrentDate';
import { newId } from '../src/storage/ids';
import { useNow } from '../src/features/practice/useNow';
import { ringBell } from '../src/features/practice/bell';
import { cancelEndBell, scheduleEndBell } from '../src/features/practice/endBell';
import { minutesToday } from '../src/features/practice/minutes';
import {
  breathPhase,
  circleScale,
  elapsedMs,
  endsAt,
  formatClock,
  guideStepIndex,
  isFinished,
  isPaused,
  lateByMs,
  MIN_COUNTED_MS,
  pauseTimer,
  remainingMs,
  resumeTimer,
  shouldSave,
  startTimer,
  toSession,
  type TimerState,
} from '../src/features/practice/timer';
import { GUIDE_STEPS } from '../assets/guide/steps';
import { mixPlayer } from '../src/features/sounds/mixPlayerInstance';
import { goalProgress, progressLabel } from '../src/features/goals/progress';
import { displayTitle } from '../src/features/goals/labels';

/** If the app only notices the end this late and a backup notification was armed, that notification has already rung, so the app doesn't ring again. */
const LATE_BELL_MS = 3000;
const FADE_MS = 5000;

type Stage = 'running' | 'done';

export default function SessionScreen() {
  const params = useLocalSearchParams<{ minutes?: string; guide?: string; bells?: string; mix?: string }>();
  const minutes = Math.min(Math.max(Number(params.minutes) || 10, 1), 60);
  const guideOn = params.guide === '1';
  const bellsOn = params.bells !== '0';
  const mixOn = params.mix === '1';

  const { update } = useAppData();
  const c = useColors();
  const [timer, setTimer] = useState<TimerState>(() => startTimer(Date.now(), minutes));
  const [stage, setStage] = useState<Stage>('running');
  const now = useNow(stage === 'running' ? 50 : null);

  // Refs hold the latest values for code that runs outside a render (timers, unmount).
  const timerRef = useRef(timer);
  timerRef.current = timer;
  const stageRef = useRef<Stage>('running');
  const notificationRef = useRef<string | null>(null);

  // Counts reschedule calls, so a call that finishes after a newer one (or after the end) drops its notification.
  const rescheduleGenRef = useRef(0);

  async function reschedule(t: TimerState) {
    const gen = ++rescheduleGenRef.current;
    await cancelEndBell(notificationRef.current);
    notificationRef.current = null;
    if (!bellsOn || isPaused(t) || gen !== rescheduleGenRef.current) return;
    const id = await scheduleEndBell(endsAt(t, Date.now()));
    // A pause, resume or end may have happened while scheduling.
    if (gen !== rescheduleGenRef.current || stageRef.current !== 'running') await cancelEndBell(id);
    else notificationRef.current = id;
  }

  function finish(completed: boolean) {
    if (stageRef.current !== 'running') return;
    stageRef.current = 'done';
    const at = Date.now();
    const t = timerRef.current;
    const backupArmed = notificationRef.current !== null;
    cancelEndBell(notificationRef.current);
    notificationRef.current = null;

    // Skip the app's bell only when a backup notification was armed and has already rung.
    const backupRang = completed && backupArmed && lateByMs(t, at) > LATE_BELL_MS;
    if (bellsOn && !backupRang) ringBell();
    if (mixOn) mixPlayer.fadeOut(FADE_MS);

    if (shouldSave(t, at, completed)) {
      const session = toSession(newId(), t, at, completed);
      update((d) => ({ ...d, sessions: [...d.sessions, session] }));
    }
    setStage('done');
  }

  const mountedRef = useRef(false);

  // Start: bell, mix and backup end bell.
  useEffect(() => {
    mountedRef.current = true;
    if (bellsOn) ringBell();
    if (mixOn) mixPlayer.play();
    reschedule(timerRef.current);
    return () => {
      mountedRef.current = false;
      // Leaving the screen any other way (for example Android's back button) ends the session.
      // The check runs a moment later so React's development double mount doesn't end it.
      setTimeout(() => {
        if (!mountedRef.current) finish(false);
      }, 0);
    };
    // Runs once for this session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (stage === 'running' && isFinished(timer, now)) finish(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, stage, timer]);

  function togglePause() {
    const at = Date.now();
    const next = isPaused(timer) ? resumeTimer(timer, at) : pauseTimer(timer, at);
    setTimer(next);
    timerRef.current = next;
    if (mixOn) {
      if (isPaused(next)) mixPlayer.stop();
      else mixPlayer.play();
    }
    reschedule(next);
  }

  async function endEarly() {
    const short = elapsedMs(timerRef.current, Date.now()) < MIN_COUNTED_MS;
    const ok = await confirm(
      'End this session?',
      short ? "Sessions shorter than 1 minute aren't saved." : 'The time you have practised so far will be saved.',
      'End',
    );
    if (ok) finish(false);
  }

  if (stage === 'done') {
    return <DoneView />;
  }

  const elapsed = elapsedMs(timer, now);
  const breath = breathPhase(elapsed);
  const scale = circleScale(breath);
  const step = guideOn ? GUIDE_STEPS[guideStepIndex(elapsed, timer.plannedMs, GUIDE_STEPS.length)] : null;

  return (
    <Screen scroll={false} narrow gradient>
      <View style={styles.center}>
        <Text style={[styles.clock, { color: c.text }]} accessibilityLabel={`${formatClock(remainingMs(timer, now))} left`}>
          {formatClock(remainingMs(timer, now))}
        </Text>
        <View style={styles.circleBox}>
          <View style={[styles.circle, styles.outerRing, { borderColor: c.accent, transform: [{ scale }] }]} />
          <View style={[styles.circle, styles.innerRing, { borderColor: c.accent, transform: [{ scale }] }]} />
          <View style={[styles.circle, styles.core, { backgroundColor: c.accentSoft, borderColor: c.accent, transform: [{ scale }] }]} />
          <Text style={[type.heading, { color: c.text }]}>
            {isPaused(timer) ? 'Paused' : breath.phase === 'in' ? 'Breathe in' : 'Breathe out'}
          </Text>
        </View>
        {step ? (
          <Card>
            <Body>{step}</Body>
          </Card>
        ) : null}
      </View>
      <View style={styles.buttons}>
        <Button label={isPaused(timer) ? 'Resume' : 'Pause'} icon={isPaused(timer) ? 'play' : 'pause'} kind="secondary" onPress={togglePause} />
        <Button label="End" icon="stop" kind="danger" onPress={endEarly} />
      </View>
    </Screen>
  );
}

function DoneView() {
  const { data } = useAppData();
  const now = useCurrentDate();
  const today = minutesToday(data.sessions, now);
  const goals = data.goals.filter((g) => !g.paused && g.kind !== 'custom');

  return (
    <Screen narrow gradient>
      <FadeIn style={styles.done}>
        <View style={styles.doneHeader}>
          <IconBadge name="check" large />
          <Title>Well done</Title>
          <Body>
            You have practised {today} {today === 1 ? 'minute' : 'minutes'} today.
          </Body>
        </View>
        {goals.map((g) => {
          const p = goalProgress(g, data, now, data.settings.weekStart);
          return (
            <Card key={g.id}>
              <Heading>{displayTitle(g)}</Heading>
              <ProgressBar value={p.current / p.target} />
              <Body muted>{p.done ? `Done: ${progressLabel(g, p)}` : progressLabel(g, p)}</Body>
            </Card>
          );
        })}
        <Button label="Done" onPress={() => goBack('/')} />
      </FadeIn>
    </Screen>
  );
}

const CIRCLE = 260;

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  clock: { ...type.display, fontVariant: ['tabular-nums'] },
  circleBox: { width: CIRCLE, height: CIRCLE, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', borderRadius: radius.pill },
  outerRing: { width: CIRCLE, height: CIRCLE, borderWidth: 1, opacity: 0.2 },
  innerRing: { width: CIRCLE - space.xl, height: CIRCLE - space.xl, borderWidth: 1, opacity: 0.4 },
  core: { width: CIRCLE - space.xxl * 2, height: CIRCLE - space.xxl * 2, borderWidth: 2 },
  buttons: { flexDirection: 'row', gap: space.md, justifyContent: 'center', paddingBottom: space.md },
  done: { gap: space.lg },
  doneHeader: { alignItems: 'center', gap: space.sm },
});
