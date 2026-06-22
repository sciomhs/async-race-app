import { useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { WINNERS_PER_PAGE } from '@/shared/constants';
import { pageCount } from '@/shared/utils/format';
import { Pagination } from '@/shared/ui/Pagination/Pagination';
import { useGetAllCarsQuery } from '@/services/api/garageApi';
import { useGetWinnersQuery } from '@/services/api/winnersApi';
import { joinWinners } from './joinWinners';
import { WinnersTable } from './WinnersTable';
import {
  selectWinnersOrder,
  selectWinnersPage,
  selectWinnersSort,
  setWinnersPage,
} from './winnersUiSlice';
import styles from './WinnersView.module.css';

export function WinnersView() {
  const dispatch = useAppDispatch();
  const page = useAppSelector(selectWinnersPage);
  const sort = useAppSelector(selectWinnersSort);
  const order = useAppSelector(selectWinnersOrder);
  const { data: winners } = useGetWinnersQuery({ page, sort, order });
  const { data: cars } = useGetAllCarsQuery();

  const total = winners?.total ?? 0;
  const totalPages = pageCount(total, WINNERS_PER_PAGE);
  const rows = useMemo(() => joinWinners(winners?.items ?? [], cars ?? []), [winners, cars]);

  return (
    <section className={styles.view}>
      <h1 className={styles.title}>
        Winners <span className={styles.count}>({total})</span>
      </h1>
      {rows.length === 0 ? (
        <p className={styles.empty}>No winners yet — race some cars first.</p>
      ) : (
        <WinnersTable rows={rows} startIndex={(page - 1) * WINNERS_PER_PAGE} />
      )}
      <Pagination
        page={page}
        totalPages={totalPages}
        onChange={(next) => dispatch(setWinnersPage(next))}
      />
    </section>
  );
}
