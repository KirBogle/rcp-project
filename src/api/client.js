import axios from 'axios';


const BASE_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, 
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new Error(error.code === 'ECONNABORTED' ? 'Превышено время ожидания' : 'Сетевая ошибка')
      );
    }

    const { status, data } = error.response;

    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    const message =
      data?.message ||
      (status === 401 ? 'Не авторизован' :
       status === 403 ? 'Доступ запрещён' :
       status === 404 ? 'Не найдено' :
       status >= 500 ? 'Ошибка сервера' :
       `Ошибка ${status}`);

    return Promise.reject(new Error(message));
  }
);

export default api;