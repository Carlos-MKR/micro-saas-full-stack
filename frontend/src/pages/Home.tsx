import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 space-y-8 bg-gray-50 dark:bg-gray-900">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">
          Suscripciones MicroSaaS
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">Únete a la mejor plataforma hoy y desbloquea funciones premium.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full">
        <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 hover:shadow-2xl transition-all">
          <h2 className="text-2xl font-bold mb-4">Plan Básico</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Perfecto para empezar</p>
          <p className="text-4xl font-bold mb-6">$5<span className="text-lg text-gray-500">/mes</span></p>
          <Link to="/login" className="block w-full py-3 text-center rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 font-semibold transition-colors">
            Empezar
          </Link>
        </div>
        <div className="relative p-6 bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl shadow-xl text-white transform md:scale-105">
          <div className="absolute top-0 right-0 bg-yellow-400 text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-2xl text-black">POPULAR</div>
          <h2 className="text-2xl font-bold mb-4">Plan Pro</h2>
          <p className="text-blue-100 mb-6">Todo lo que necesitas</p>
          <p className="text-4xl font-bold mb-6">$15<span className="text-lg text-blue-200">/mes</span></p>
          <Link to="/login" className="block w-full py-3 text-center rounded-xl bg-white text-purple-700 hover:bg-gray-50 font-semibold transition-colors shadow-lg">
            Suscribirse Ahora
          </Link>
        </div>
      </div>
    </div>
  );
}
