import { CarIcon } from '@/shared/ui/CarIcon/CarIcon';
import { formatSeconds } from '@/shared/utils/format';
import type { WinnerRow } from '@/shared/types';
import { SortableHeader } from './SortableHeader';
import styles from './WinnersTable.module.css';

interface WinnersTableProps {
  rows: WinnerRow[];
  startIndex: number;
}

export function WinnersTable({ rows, startIndex }: WinnersTableProps) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>№</th>
          <th>Car</th>
          <th>Name</th>
          <SortableHeader field="wins" label="Wins" />
          <SortableHeader field="time" label="Best time (s)" />
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={row.id}>
            <td>{startIndex + index + 1}</td>
            <td>
              <CarIcon color={row.color} className={styles.icon} title={row.name} />
            </td>
            <td>{row.name}</td>
            <td>{row.wins}</td>
            <td>{formatSeconds(row.time)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
