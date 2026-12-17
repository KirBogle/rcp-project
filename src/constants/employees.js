export const JOBS = ['Тренер', 'Админ', 'Посетитель'];

export const STATUSES = ['Активен', 'В отпуске', 'Уволен'];

export const DEPARTMENTS = ['Тренировки', 'Администрация', 'Ресепшн', 'Клининг'];

export const emptyEmployee = () => ({
  name: '',
  email: '',
  phone: '',
  job: 'Посетитель',
  status: 'Активен',
  department: 'Администрация',
  hireDate: new Date().toISOString().slice(0, 10),
});
