import { Button } from '../Button/Button';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({ page, totalPages, onChange, disabled = false }: PaginationProps) {
  return (
    <div className={styles.pagination}>
      <Button
        variant="secondary"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Prev
      </Button>
      <span className={styles.status}>
        Page {page} / {totalPages}
      </span>
      <Button
        variant="secondary"
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </div>
  );
}
