import { useAppSelector } from '@/app/hooks';
import { formatSeconds } from '@/shared/utils/format';
import { selectWinner } from './raceSlice';
import styles from './WinnerBanner.module.css';

export function WinnerBanner() {
  const winner = useAppSelector(selectWinner);
  if (!winner) {
    return null;
  }
  return (
    <div className={styles.banner} role="status" aria-live="polite">
      🏆 <strong>{winner.name}</strong> won the race in {formatSeconds(winner.time)} s!
    </div>
  );
}
