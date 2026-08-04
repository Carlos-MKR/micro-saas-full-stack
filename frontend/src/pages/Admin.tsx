import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

interface UserData {
  _id: string;
  email: string;
  role: string;
  subscriptionStatus: string;
}

export default function Admin() {
  const { user, token } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);

  useEffect(() => {
    if (user?.role === 'admin') {
      axios.get('http://localhost:3000/users/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setUsers(res.data)).catch(err => console.error(err));
    }
  }, [user, token]);

  if (user?.role !== 'admin') {
    return <div className="min-h-screen flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-900"><h1 className="text-2xl text-red-500 font-bold">Acceso Denegado</h1></div>;
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">Panel de Administración</h1>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50">
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">Correo Electrónico</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">Rol</th>
                <th className="p-4 font-semibold text-gray-600 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700">Estado</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="p-4 border-b border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200">{u.email}</td>
                  <td className="p-4 border-b border-gray-100 dark:border-gray-700 text-gray-800 dark:text-gray-200">{u.role === 'admin' ? 'Administrador' : 'Usuario'}</td>
                  <td className="p-4 border-b border-gray-100 dark:border-gray-700">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${u.subscriptionStatus === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'}`}>
                      {u.subscriptionStatus === 'active' ? 'Activa' : (u.subscriptionStatus === 'inactive' ? 'Inactiva' : u.subscriptionStatus)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
