import { createAsyncThunk } from '@reduxjs/toolkit';
import EmployeeAPI from '../../api/service';

export const fetchEmployees = createAsyncThunk(
  'employee/fetchEmployees',
  async (_, { rejectWithValue }) => {
    try {
      return await EmployeeAPI.all();
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось загрузить сотрудников');
    }
  },
);

export const addEmployee = createAsyncThunk(
  'employee/addEmployee',
  async (employee, { rejectWithValue }) => {
    try {
      return await EmployeeAPI.add(employee);
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось добавить сотрудника');
    }
  },
);

export const updateEmployee = createAsyncThunk(
  'employee/updateEmployee',
  async (employee, { rejectWithValue }) => {
    try {
      return await EmployeeAPI.update(employee);
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось обновить сотрудника');
    }
  },
);

export const deleteEmployee = createAsyncThunk(
  'employee/deleteEmployee',
  async (id, { rejectWithValue }) => {
    try {
      await EmployeeAPI.delete(id);
      return [id];
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось удалить сотрудника');
    }
  },
);

export const deleteEmployees = createAsyncThunk(
  'employee/deleteEmployees',
  async (ids, { rejectWithValue }) => {
    try {
      await Promise.all(ids.map((id) => EmployeeAPI.delete(id)));
      return ids;
    } catch (error) {
      return rejectWithValue(error.message || 'Не удалось удалить сотрудников');
    }
  },
);
