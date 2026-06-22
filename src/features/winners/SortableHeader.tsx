import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { WinnersSortField } from '@/shared/types';
import { selectWinnersOrder, selectWinnersSort, toggleSort } from './winnersUiSlice';
import styles from './WinnersTable.module.css';

interface SortableHeaderProps {
  field: WinnersSortField;
  label: string;
}

export function SortableHeader({ field, label }: SortableHeaderProps) {
  const dispatch = useAppDispatch();
  const sort = useAppSelector(selectWinnersSort);
  const order = useAppSelector(selectWinnersOrder);
  const active = sort === field;

  let indicator = '';
  let ariaSort: 'ascending' | 'descending' | 'none' = 'none';
  if (active) {
    indicator = order === 'ASC' ? ' ▲' : ' ▼';
    ariaSort = order === 'ASC' ? 'ascending' : 'descending';
  }

  return (
    <th aria-sort={ariaSort}>
      <button
        type="button"
        className={styles.sortButton}
        onClick={() => dispatch(toggleSort(field))}
      >
        {label}
        {indicator}
      </button>
    </th>
  );
}
