import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployees } from '../../store/actions/employeeActions';

export default function Employees() {
  const dispatch = useDispatch();
  const { employees, loading } = useSelector((state) => state.employee);


  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  if (loading) {
    return <p>Загрузка...</p>;
  }

  return (
    <div className="container">
  <h1>Сотрудники</h1>
  <ul>
    {employees && employees.length > 0 ? (
      employees.map((employee) => (
        <li key={employee.id}>
          {employee.name} — {employee.job}
        </li>
      ))
    ) : (
      <li>Нет данных о сотрудниках</li>
    )}
  </ul>
</div>
  );
}
