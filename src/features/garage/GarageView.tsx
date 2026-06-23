import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { CARS_PER_PAGE } from '@/shared/constants';
import { pageCount } from '@/shared/utils/format';
import { Pagination } from '@/shared/ui/Pagination/Pagination';
import { useGetCarsQuery } from '@/services/api/garageApi';
import { RaceControllerProvider } from '@/features/race/RaceControllerContext';
import { WinnerBanner } from '@/features/race/WinnerBanner';
import { selectRacing } from '@/features/race/raceSlice';
import { CarForm } from './CarForm';
import { CarList } from './CarList';
import { RaceControls } from './RaceControls';
import { selectGaragePage, setGaragePage } from './garageUiSlice';
import styles from './GarageView.module.css';

export function GarageView() {
  const dispatch = useAppDispatch();
  const page = useAppSelector(selectGaragePage);
  const racing = useAppSelector(selectRacing);
  const { data } = useGetCarsQuery(page);
  const total = data?.total ?? 0;
  const cars = data?.items ?? [];
  const totalPages = pageCount(total, CARS_PER_PAGE);

  // If deleting the last car on a page leaves the current page out of range,
  // step back to the last real page (the spec's "hide the empty page" rule).
  useEffect(() => {
    if (page > totalPages) {
      dispatch(setGaragePage(totalPages));
    }
  }, [page, totalPages, dispatch]);

  return (
    <RaceControllerProvider>
      <section className={styles.view}>
        <header className={styles.header}>
          <h1 className={styles.title}>
            Garage <span className={styles.count}>({total})</span>
          </h1>
        </header>
        <CarForm />
        <RaceControls cars={cars} />
        <WinnerBanner />
        <CarList cars={cars} />
        <Pagination
          page={page}
          totalPages={totalPages}
          disabled={racing}
          onChange={(next) => dispatch(setGaragePage(next))}
        />
      </section>
    </RaceControllerProvider>
  );
}
