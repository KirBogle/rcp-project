import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addEmployee,
  deleteEmployee,
  deleteEmployees,
  fetchEmployees,
  updateEmployee,
} from '../../store/actions/employeeActions';
import Layout from '../../components/Layout';
import EmployeeFormDialog from '../../components/EmployeeFormDialog';
import ConfirmDialog from '../../components/ConfirmDialog';
import { JOBS, STATUSES } from '../../constants/employees';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import AddIcon from '@mui/icons-material/Add';
import ClearIcon from '@mui/icons-material/Clear';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';

const columns = [
  { id: 'id', label: 'ID', sortable: true },
  { id: 'name', label: 'Имя', sortable: true },
  { id: 'job', label: 'Должность', sortable: true },
  { id: 'department', label: 'Отдел', sortable: true },
  { id: 'status', label: 'Статус', sortable: true },
  { id: 'email', label: 'Email', sortable: true },
  { id: 'phone', label: 'Телефон', sortable: false },
  { id: 'hireDate', label: 'Дата приёма', sortable: true },
];

const jobColor = (job) => {
  if (job === 'Админ') return 'error';
  if (job === 'Тренер') return 'success';
  return 'default';
};

const statusColor = (status) => {
  if (status === 'Активен') return 'success';
  if (status === 'В отпуске') return 'warning';
  return 'default';
};

const formatDate = (value) => {
  if (!value) return '—';
  const [year, month, day] = String(value).split('-');
  return day && month && year ? `${day}.${month}.${year}` : String(value);
};

export default function Employees() {
  const dispatch = useDispatch();
  const { employees, loading, error } = useSelector((state) => state.employee);

  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orderBy, setOrderBy] = useState('id');
  const [order, setOrder] = useState('asc');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [selected, setSelected] = useState([]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [dialogError, setDialogError] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [snack, setSnack] = useState(null);

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchQuery =
        !query ||
        String(employee.name).toLowerCase().includes(query) ||
        String(employee.email ?? '').toLowerCase().includes(query);
      const matchJob = jobFilter === 'all' || employee.job === jobFilter;
      const matchStatus = statusFilter === 'all' || employee.status === statusFilter;
      return matchQuery && matchJob && matchStatus;
    });
  }, [employees, search, jobFilter, statusFilter]);

  const sorted = useMemo(() => {
    const rows = [...filtered];
    rows.sort((a, b) => {
      const left = a[orderBy];
      const right = b[orderBy];
      const compare =
        orderBy === 'id'
          ? Number(left) - Number(right)
          : String(left ?? '').localeCompare(String(right ?? ''), 'ru', {
              numeric: true,
            });

      return order === 'asc' ? compare : -compare;
    });
    return rows;
  }, [filtered, orderBy, order]);

  const maxPage = Math.max(0, Math.ceil(sorted.length / rowsPerPage) - 1);
  const safePage = Math.min(page, maxPage);

  const paged = useMemo(
    () => sorted.slice(safePage * rowsPerPage, safePage * rowsPerPage + rowsPerPage),
    [sorted, safePage, rowsPerPage],
  );

  // Выделение держим в актуальном виде без эффекта: отбрасываем исчезнувшие id.
  const selectedIds = useMemo(() => {
    const present = new Set(employees.map((employee) => employee.id));
    return selected.filter((id) => present.has(id));
  }, [selected, employees]);

  const pageIds = paged.map((employee) => employee.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const somePageSelected =
    pageIds.some((id) => selectedIds.includes(id)) && !allPageSelected;
  const filtersActive =
    search.trim() !== '' || jobFilter !== 'all' || statusFilter !== 'all';

  const handleSort = (columnId) => {
    if (orderBy === columnId) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrderBy(columnId);
      setOrder('asc');
    }
  };

  const toggleAllOnPage = () => {
    if (allPageSelected) {
      setSelected((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelected((prev) => [...new Set([...prev, ...pageIds])]);
    }
  };

  const toggleOne = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetFilters = () => {
    setSearch('');
    setJobFilter('all');
    setStatusFilter('all');
    setPage(0);
  };

  const openAdd = () => {
    setEditing(null);
    setDialogError(null);
    setDialogOpen(true);
  };

  const openEdit = (employee) => {
    setEditing(employee);
    setDialogError(null);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (!submitting) {
      setDialogOpen(false);
      setEditing(null);
    }
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setDialogError(null);

    try {
      if (editing) {
        await dispatch(updateEmployee({ id: editing.id, ...values })).unwrap();
        setSnack({ severity: 'success', text: 'Сотрудник обновлён' });
      } else {
        await dispatch(addEmployee(values)).unwrap();
        setSnack({ severity: 'success', text: 'Сотрудник добавлен' });
      }

      setDialogOpen(false);
      setEditing(null);
    } catch (submitError) {
      setDialogError(submitError);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);

    try {
      await dispatch(deleteEmployee(toDelete.id)).unwrap();
      setSelected((prev) => prev.filter((id) => id !== toDelete.id));
      setSnack({ severity: 'success', text: 'Сотрудник удалён' });
      setToDelete(null);
    } catch (deleteError) {
      setSnack({ severity: 'error', text: deleteError });
    } finally {
      setDeleting(false);
    }
  };

  const confirmBulkDelete = async () => {
    setDeleting(true);
    const ids = selectedIds;

    try {
      await dispatch(deleteEmployees(ids)).unwrap();
      setSnack({ severity: 'success', text: `Удалено сотрудников: ${ids.length}` });
      setSelected([]);
      setBulkOpen(false);
    } catch (deleteError) {
      setSnack({ severity: 'error', text: deleteError });
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    const header = [
      'ID',
      'Имя',
      'Должность',
      'Отдел',
      'Статус',
      'Email',
      'Телефон',
      'Дата приёма',
    ];
    const lines = sorted.map((employee) => [
      employee.id,
      employee.name,
      employee.job,
      employee.department,
      employee.status,
      employee.email,
      employee.phone,
      employee.hireDate,
    ]);
    const csv = [header, ...lines]
      .map((row) =>
        row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(';'),
      )
      .join('\r\n');

    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'employees.csv';
    link.click();
    URL.revokeObjectURL(url);
    setSnack({ severity: 'success', text: 'Файл employees.csv выгружен' });
  };

  const showSkeleton = loading && employees.length === 0;

  return (
    <Layout>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 3 }}
      >
        <Typography variant="h4" component="h1">
          Сотрудники
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>
          Добавить
        </Button>
      </Stack>

      {error && employees.length === 0 ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mb: 2 }}>
        <TextField
          size="small"
          placeholder="Поиск по имени или email"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 240, flexGrow: 1, maxWidth: 360 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: search ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => {
                      setSearch('');
                      setPage(0);
                    }}
                    aria-label="Очистить"
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            },
          }}
        />

        <TextField
          select
          size="small"
          label="Должность"
          value={jobFilter}
          onChange={(event) => {
            setJobFilter(event.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 170 }}
        >
          <MenuItem value="all">Все должности</MenuItem>
          {JOBS.map((job) => (
            <MenuItem key={job} value={job}>
              {job}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Статус"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="all">Все статусы</MenuItem>
          {STATUSES.map((status) => (
            <MenuItem key={status} value={status}>
              {status}
            </MenuItem>
          ))}
        </TextField>

        <Button
          onClick={resetFilters}
          disabled={!filtersActive}
          startIcon={<ClearIcon />}
          color="inherit"
        >
          Сбросить
        </Button>

        <Tooltip title="Обновить">
          <span>
            <IconButton onClick={() => dispatch(fetchEmployees())} disabled={loading}>
              {loading ? <CircularProgress size={20} /> : <RefreshIcon />}
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Найдено {sorted.length} из {employees.length}
        </Typography>
        {selectedIds.length > 0 ? (
          <Typography variant="body2" color="primary">
            · Выбрано: {selectedIds.length}
          </Typography>
        ) : null}

        <Box sx={{ flexGrow: 1 }} />

        <Button startIcon={<DownloadIcon />} onClick={exportCsv} disabled={sorted.length === 0}>
          Экспорт CSV
        </Button>
        <Button
          color="error"
          variant="outlined"
          startIcon={<DeleteIcon />}
          onClick={() => setBulkOpen(true)}
          disabled={selectedIds.length === 0}
        >
          Удалить выбранные{selectedIds.length ? ` (${selectedIds.length})` : ''}
        </Button>
      </Box>

      <TableContainer component={Paper} elevation={2}>
        <Table sx={{ minWidth: 900 }}>
          <TableHead
            sx={{
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark'
                  ? theme.palette.grey[800]
                  : theme.palette.grey[50],
            }}
          >
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  checked={allPageSelected}
                  indeterminate={somePageSelected}
                  onChange={toggleAllOnPage}
                  disabled={paged.length === 0}
                  slotProps={{ input: { 'aria-label': 'Выбрать все на странице' } }}
                />
              </TableCell>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  sortDirection={orderBy === column.id ? order : false}
                  sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}
                >
                  {column.sortable ? (
                    <TableSortLabel
                      active={orderBy === column.id}
                      direction={orderBy === column.id ? order : 'asc'}
                      onClick={() => handleSort(column.id)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                Действия
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {showSkeleton
              ? Array.from({ length: rowsPerPage }).map((_, index) => (
                  <TableRow key={`skeleton-${index}`}>
                    <TableCell padding="checkbox">
                      <Skeleton variant="rounded" width={20} height={20} />
                    </TableCell>
                    {columns.map((column) => (
                      <TableCell key={column.id}>
                        <Skeleton />
                      </TableCell>
                    ))}
                    <TableCell align="right">
                      <Skeleton width={60} sx={{ ml: 'auto' }} />
                    </TableCell>
                  </TableRow>
                ))
              : null}

            {!showSkeleton && employees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + 2} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">Нет данных о сотрудниках</Typography>
                </TableCell>
              </TableRow>
            ) : null}

            {!showSkeleton && employees.length > 0 && sorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + 2} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary" gutterBottom>
                    Ничего не найдено по заданным фильтрам
                  </Typography>
                  <Button size="small" onClick={resetFilters}>
                    Сбросить фильтры
                  </Button>
                </TableCell>
              </TableRow>
            ) : null}

            {!showSkeleton
              ? paged.map((employee) => (
                  <TableRow
                    key={employee.id}
                    hover
                    selected={selectedIds.includes(employee.id)}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedIds.includes(employee.id)}
                        onChange={() => toggleOne(employee.id)}
                        slotProps={{ input: { 'aria-label': `Выбрать ${employee.name}` } }}
                      />
                    </TableCell>
                    <TableCell>{employee.id}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{employee.name}</TableCell>
                    <TableCell>
                      <Chip
                        label={employee.job}
                        color={jobColor(employee.job)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{employee.department}</TableCell>
                    <TableCell>
                      <Chip
                        label={employee.status}
                        color={statusColor(employee.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{employee.email}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{employee.phone}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {formatDate(employee.hireDate)}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Tooltip title="Изменить">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => openEdit(employee)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Удалить">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setToDelete(employee)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              : null}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={sorted.length}
          page={safePage}
          onPageChange={(event, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number.parseInt(event.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage="Строк на странице:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} из ${count}`}
        />
      </TableContainer>

      <EmployeeFormDialog
        open={dialogOpen}
        mode={editing ? 'edit' : 'add'}
        initialValues={editing ?? undefined}
        submitting={submitting}
        serverError={dialogError}
        onClose={closeDialog}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Удалить сотрудника?"
        message={
          toDelete
            ? `Сотрудник «${toDelete.name}» будет удалён без возможности восстановления.`
            : ''
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => (deleting ? null : setToDelete(null))}
      />

      <ConfirmDialog
        open={bulkOpen}
        title="Удалить выбранных сотрудников?"
        message={`Будет удалено сотрудников: ${selectedIds.length}. Действие необратимо.`}
        loading={deleting}
        onConfirm={confirmBulkDelete}
        onCancel={() => (deleting ? null : setBulkOpen(false))}
      />

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={3000}
        onClose={() => setSnack(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snack?.severity ?? 'info'}
          variant="filled"
          onClose={() => setSnack(null)}
        >
          {snack?.text}
        </Alert>
      </Snackbar>
    </Layout>
  );
}
