import { describe, expect, it } from 'vitest';
import reducer, { setWinnersPage, toggleSort } from './winnersUiSlice';

const initial = reducer(undefined, { type: '@@INIT' });

describe('winnersUiSlice', () => {
  it('sets the page', () => {
    expect(reducer(initial, setWinnersPage(3)).page).toBe(3);
  });

  it('switches the sort field and resets order to ASC', () => {
    const next = reducer(initial, toggleSort('wins'));
    expect(next.sort).toBe('wins');
    expect(next.order).toBe('ASC');
  });

  it('flips the order when the same field is toggled again', () => {
    const once = reducer(initial, toggleSort('time'));
    const twice = reducer(once, toggleSort('time'));
    expect(twice.sort).toBe('time');
    expect(twice.order).toBe('DESC');
  });
});
