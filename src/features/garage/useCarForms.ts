import type { FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useCreateCarMutation, useUpdateCarMutation } from '@/services/api/garageApi';
import type { CarDraft } from '@/shared/types';
import {
  cancelEdit,
  resetCreateForm,
  selectCreateForm,
  selectEditForm,
  selectEditingId,
  setCreateColor,
  setCreateName,
  setEditColor,
  setEditName,
} from './garageUiSlice';
import { isValidCarName } from './validation';

type SubmitHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;

interface CreatorModel {
  form: CarDraft;
  valid: boolean;
  isLoading: boolean;
  submit: SubmitHandler;
  onName: (value: string) => void;
  onColor: (value: string) => void;
}

interface EditorModel extends CreatorModel {
  active: boolean;
  onCancel: () => void;
}

/* Logic for the "create car" form: validation, submit, and field setters. */
export function useCarCreator(): CreatorModel {
  const dispatch = useAppDispatch();
  const form = useAppSelector(selectCreateForm);
  const [createCar, { isLoading }] = useCreateCarMutation();
  const valid = isValidCarName(form.name);

  const submit: SubmitHandler = async (event) => {
    event.preventDefault();
    if (!valid) {
      return;
    }
    await createCar({ name: form.name.trim(), color: form.color }).unwrap();
    dispatch(resetCreateForm());
  };

  return {
    form,
    valid,
    isLoading,
    submit,
    onName: (value) => dispatch(setCreateName(value)),
    onColor: (value) => dispatch(setCreateColor(value)),
  };
}

/* Logic for the "edit car" form, active only when a car is selected. */
export function useCarEditor(): EditorModel {
  const dispatch = useAppDispatch();
  const editingId = useAppSelector(selectEditingId);
  const form = useAppSelector(selectEditForm);
  const [updateCar, { isLoading }] = useUpdateCarMutation();
  const valid = isValidCarName(form.name);

  const submit: SubmitHandler = async (event) => {
    event.preventDefault();
    if (editingId === null || !valid) {
      return;
    }
    const draft: CarDraft = { name: form.name.trim(), color: form.color };
    await updateCar({ id: editingId, draft }).unwrap();
    dispatch(cancelEdit());
  };

  return {
    form,
    valid,
    isLoading,
    submit,
    active: editingId !== null,
    onName: (value) => dispatch(setEditName(value)),
    onColor: (value) => dispatch(setEditColor(value)),
    onCancel: () => dispatch(cancelEdit()),
  };
}
