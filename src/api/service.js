import api from './client';

export const AuthAPI = {
  async login(email, password) {
    // json-server не умеет надёжно фильтровать по числовым значениям,
    // поэтому ищем по email, а пароль сверяем на клиенте.
    const users = await api.get('/users', { params: { email } });
    const user = Array.isArray(users) ? users[0] : null;

    if (!user || user.password !== password) {
      throw new Error('Неверный email или пароль');
    }

    return {
      user: { id: user.id, name: user.name, email: user.email },
      token: `fake-token-${user.id}`,
    };
  },
};

const toPayload = (employee) => ({
  name: employee.name,
  email: employee.email,
  phone: employee.phone,
  job: employee.job,
  status: employee.status,
  department: employee.department,
  hireDate: employee.hireDate,
});

const EmployeeAPI = {
  all() {
    return api.get('/employees');
  },
  get(id) {
    return api.get(`/employees/${id}`);
  },
  delete(id) {
    return api.delete(`/employees/${id}`);
  },
  add(employee) {
    return api.post('/employees', toPayload(employee));
  },
  update(employee) {
    return api.put(`/employees/${employee.id}`, {
      id: employee.id,
      ...toPayload(employee),
    });
  },
};

export default EmployeeAPI;
