import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from '@/shared/constants';
import { GarageView } from '@/features/garage/GarageView';
import { WinnersView } from '@/features/winners/WinnersView';
import styles from './App.module.css';

function navClass({ isActive }: { isActive: boolean }): string {
  return [styles.link, isActive && styles.active].filter(Boolean).join(' ');
}

export function App() {
  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <span className={styles.brand}>🏎️ Async Race</span>
        <nav className={styles.nav}>
          <NavLink to={ROUTES.garage} className={navClass}>
            Garage
          </NavLink>
          <NavLink to={ROUTES.winners} className={navClass}>
            Winners
          </NavLink>
        </nav>
      </header>
      <main className={styles.main}>
        <Routes>
          <Route path={ROUTES.garage} element={<GarageView />} />
          <Route path={ROUTES.winners} element={<WinnersView />} />
          <Route path="*" element={<Navigate to={ROUTES.garage} replace />} />
        </Routes>
      </main>
    </div>
  );
}
