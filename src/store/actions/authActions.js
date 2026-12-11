import { createAsyncThunk } from '@reduxjs/toolkit';
import { AuthAPI } from '../../api/service';


export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try { 
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      const data = AuthAPI.login(email, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось войти');
    }
  },
);


export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  return null;
});
