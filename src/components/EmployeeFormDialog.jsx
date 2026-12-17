import { useEffect, useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';

import { DEPARTMENTS, JOBS, STATUSES, emptyEmployee } from '../constants/employees';

const today = () => new Date().toISOString().slice(0, 10);

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Минимум 2 символа')
    .max(50, 'Максимум 50 символов'),
  email: z.string().trim().min(1, 'Введите email').email('Некорректный email'),
  phone: z
    .string()
    .trim()
    .min(1, 'Введите телефон')
    .regex(/^\+?[\d\s()-]{10,18}$/, 'Некорректный телефон'),
  job: z.string().refine((value) => JOBS.includes(value), 'Выберите должность'),
  status: z.string().refine((value) => STATUSES.includes(value), 'Выберите статус'),
  department: z
    .string()
    .refine((value) => DEPARTMENTS.includes(value), 'Выберите отдел'),
  hireDate: z
    .string()
    .min(1, 'Укажите дату приёма')
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Некорректная дата')
    .refine((value) => value <= today(), 'Дата не может быть в будущем'),
});

export default function EmployeeFormDialog({
  open,
  mode = 'add',
  initialValues,
  submitting = false,
  serverError = null,
  onClose,
  onSubmit,
}) {
  const isEdit = mode === 'edit';

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: emptyEmployee(),
  });

  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      reset({ ...emptyEmployee(), ...initialValues });
    }
    wasOpen.current = open;
  }, [open, initialValues, reset]);

  const renderText = (name, label, extra = {}) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          label={label}
          fullWidth
          disabled={submitting}
          error={Boolean(errors[name])}
          helperText={errors[name]?.message}
          {...extra}
        />
      )}
    />
  );

  const renderSelect = (name, label, options) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          select
          label={label}
          fullWidth
          disabled={submitting}
          error={Boolean(errors[name])}
          helperText={errors[name]?.message}
        >
          {options.map((option) => (
            <MenuItem key={option} value={option}>
              {option}
            </MenuItem>
          ))}
        </TextField>
      )}
    />
  );

  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      fullWidth
      maxWidth="md"
    >
      <DialogTitle>{isEdit ? 'Изменить сотрудника' : 'Новый сотрудник'}</DialogTitle>

      <DialogContent>
        {serverError ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {serverError}
          </Alert>
        ) : null}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            columnGap: 2,
            rowGap: 0.5,
            mt: 1,
          }}
        >
          <Box sx={{ gridColumn: { sm: '1 / -1' } }}>{renderText('name', 'Имя')}</Box>
          {renderText('email', 'Email', { type: 'email' })}
          {renderText('phone', 'Телефон')}
          {renderSelect('job', 'Должность', JOBS)}
          {renderSelect('status', 'Статус', STATUSES)}
          {renderSelect('department', 'Отдел', DEPARTMENTS)}
          {renderText('hireDate', 'Дата приёма', {
            type: 'date',
            slotProps: { inputLabel: { shrink: true } },
          })}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={submitting} color="inherit">
          Отмена
        </Button>
        <Button
          onClick={handleSubmit(onSubmit)}
          variant="contained"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
        >
          {isEdit ? 'Сохранить' : 'Добавить'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
