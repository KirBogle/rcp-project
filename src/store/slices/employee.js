import { createSlice } from '@reduxjs/toolkit';
import {
  addEmployee,
  deleteEmployee,
  deleteEmployees,
  fetchEmployees,
  updateEmployee,
} from '../actions/employeeActions';

const initialState = {
  employees: [],
  loading: false,
  error: null,
};

const removeByIds = (employees, ids) =>
  employees.filter((item) => !ids.includes(item.id));

const employeeSlice = createSlice({
  name: 'employee',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Не удалось загрузить сотрудников';
      })
      .addCase(addEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addEmployee.fulfilled, (state, action) => {
        state.loading = false;
        state.employees.push(action.payload);
      })
      .addCase(addEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Не удалось добавить сотрудника';
      })
      .addCase(updateEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = state.employees.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(updateEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Не удалось обновить сотрудника';
      })
      .addCase(deleteEmployee.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = removeByIds(state.employees, action.payload);
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Не удалось удалить сотрудника';
      })
      .addCase(deleteEmployees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = removeByIds(state.employees, action.payload);
      })
      .addCase(deleteEmployees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Не удалось удалить сотрудников';
      });
  },
});

export default employeeSlice.reducer;
