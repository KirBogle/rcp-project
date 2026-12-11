import { createAsyncThunk } from '@reduxjs/toolkit';
import EmployeeAPI from '../../api/service';



export const fetchEmployees = createAsyncThunk(
  'employee/fetchEmployees',
  async (_, { rejectWithValue }) => {
   try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      return EmployeeAPI.all(); 
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось загрузить сотрудников');
    }
  }
);

export const addEmployee = createAsyncThunk(
  'employee/addEmployee',
  async (employee, { rejectWithValue }) => {
    try {
     await new Promise((resolve) => setTimeout(resolve, 500));
    
      const created = EmployeeAPI.add(employee);

      return created;
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось добавить сотрудника');
    }
  },
);
