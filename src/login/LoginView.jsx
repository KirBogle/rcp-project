import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../store/actions/authActions';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';

export default function LoginView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuth } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isAuth) navigate('/employees');
  }, [isAuth, navigate]);

  const onSubmit = (event) => {
    event.preventDefault();
    dispatch(loginUser({ email, password }));
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box sx={{ 
        flex: 1, 
        display: { xs: 'none', md: 'flex' }, 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1976d2 0%, #115293 100%)',
        color: 'white',
        p: 4 
      }}>
        <Typography variant="h2" fontWeight="bold" gutterBottom>
          GYM
        </Typography>
        <Typography variant="h6">
          Управляйте вашей командой эффективно
        </Typography>
      </Box>

      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4, bgcolor: 'background.default' }}>
        <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: 400, borderRadius: 3 }}>
          <Typography variant="h4" component="h1" align="center" gutterBottom color="primary">
            Вход
          </Typography>

          <Box component="form" onSubmit={onSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 2 }}>
            <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth required disabled={loading} />
            <TextField label="Пароль" type="password" value={password} onChange={(e) => setPassword(e.target.value)} fullWidth required disabled={loading} />
            
            {error && <Alert severity="error">{error}</Alert>}

            <Button type="submit" variant="contained" size="large" disabled={loading} fullWidth sx={{ mt: 1 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Войти'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}