import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { loginUser } from '../store/actions/authActions';
import { useColorMode } from '../context/ColorModeContext';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';

const schema = z.object({
  email: z
    .string()
    .min(1, 'Введите email')
    .email('Некорректный email'),
  password: z.string().min(6, 'Минимум 6 символов'),
});

export default function LoginView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuth } = useSelector((state) => state.auth);
  const { mode, toggleColorMode } = useColorMode();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (isAuth) navigate('/employees');
  }, [isAuth, navigate]);

  const onSubmit = handleSubmit((values) => {
    dispatch(loginUser(values));
  });

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Tooltip title={mode === 'light' ? 'Тёмная тема' : 'Светлая тема'}>
        <IconButton
          onClick={toggleColorMode}
          aria-label="Переключить тему"
          sx={{ position: 'fixed', top: 16, right: 16, zIndex: 10 }}
        >
          {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
        </IconButton>
      </Tooltip>

      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #1976d2 0%, #115293 100%)',
          color: 'white',
          p: 4,
        }}
      >
        <Typography variant="h2" fontWeight="bold" gutterBottom>
          GYM
        </Typography>
        <Typography variant="h6">Управляйте вашей командой эффективно</Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 4,
          bgcolor: 'background.default',
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 400, borderRadius: 3 }}>
          <Typography variant="h4" component="h1" align="center" gutterBottom color="primary">
            Вход
          </Typography>

          <Box
            component="form"
            onSubmit={onSubmit}
            noValidate
            sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 2 }}
          >
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  type="email"
                  fullWidth
                  disabled={loading}
                  error={Boolean(errors.email)}
                  helperText={errors.email?.message}
                />
              )}
            />

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Пароль"
                  type="password"
                  fullWidth
                  disabled={loading}
                  error={Boolean(errors.password)}
                  helperText={errors.password?.message}
                />
              )}
            />

            {error && <Alert severity="error">{error}</Alert>}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              fullWidth
              sx={{ mt: 1 }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Войти'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
