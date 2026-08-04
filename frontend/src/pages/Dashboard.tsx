import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useRef } from 'react';

export default function Dashboard() {
  const { user, token, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const isSuccess = searchParams.get('success') === 'true';

    if (isSuccess) {
      console.log('[Dashboard] Pago exitoso detectado, iniciando polling...');
      let attempts = 0;

      const poll = async () => {
        if (!isMountedRef.current) return;
        attempts++;
        console.log(`[Dashboard] Polling intento #${attempts}`);
        await refreshUser();
      };

      // Primer intento inmediato
      poll();
      // Polling cada 2 segundos, máximo 20 intentos (40 segundos)
      pollingRef.current = setInterval(() => {
        if (attempts >= 20) {
          console.log('[Dashboard] Max polling alcanzado, deteniendo...');
          if (pollingRef.current) clearInterval(pollingRef.current);
          return;
        }
        poll();
      }, 2000);
    } else {
      // Cargar datos frescos siempre que se monta el dashboard
      refreshUser();
    }

    return () => {
      isMountedRef.current = false;
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Detener polling cuando la suscripción se activa
  useEffect(() => {
    if (user?.subscriptionStatus === 'active' && pollingRef.current) {
      console.log('[Dashboard] Suscripción activa detectada, deteniendo polling.');
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, [user?.subscriptionStatus]);

  const handleSubscribe = async (planType: 'basic' | 'pro') => {
    try {
      const t = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:3000/stripe/checkout',
        { planType },
        { headers: { Authorization: `Bearer ${t}` } }
      );
      window.location.href = res.data.url;
    } catch (err) {
      console.error(err);
      alert('Error al crear la sesión de pago');
    }
  };

  if (!user) return <div className="p-8 text-center text-xl text-gray-900 dark:text-white">Por favor, inicia sesión.</div>;

  const isActive = user.subscriptionStatus === 'active';
  const isPro = user.planName === 'Plan Pro';
  const isBasic = user.planName === 'Plan Basico';

  return (
    <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div className="p-8 bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2 text-gray-900 dark:text-white">Bienvenido, {user.email}</h1>
            <p className="text-gray-500 dark:text-gray-400">Gestiona tu suscripción aquí.</p>
          </div>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="px-6 py-2 bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 font-semibold rounded-xl transition-colors shadow-sm"
          >
            Cerrar Sesión
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Estado actual */}
          <div className="p-8 bg-gradient-to-br from-gray-800 to-gray-900 text-white rounded-3xl shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 22h20L12 2zm0 4.3l7 14H5l7-14z"/></svg>
              </div>
              <h2 className="text-2xl font-bold mb-4 relative z-10">Estado Actual</h2>

              <div className="flex flex-col gap-2 mb-6 relative z-10">
                <div className="inline-block px-4 py-2 rounded-full bg-white/20 backdrop-blur-md border border-white/10 w-fit">
                  <span className="font-semibold">{isActive ? '✅ Activa' : '⚪ Inactiva'}</span>
                </div>
                {isActive && user.planName && (
                  <div className="inline-block px-4 py-2 rounded-full border border-white/10 w-fit"
                    style={{ background: isPro ? 'rgba(139, 92, 246, 0.4)' : 'rgba(59, 130, 246, 0.4)' }}
                  >
                    <span className="font-bold text-sm">{isPro ? '👑' : '⭐'} {user.planName}</span>
                  </div>
                )}
              </div>
            </div>

            {!isActive ? (
              <div className="mt-4 space-y-3">
                <p className="relative z-10 text-gray-300 text-sm mb-4">Elige tu plan y desbloquea funcionalidades premium.</p>
                <button onClick={() => handleSubscribe('basic')} className="relative z-10 w-full py-3 bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-400 transition-colors shadow-lg">
                  ⭐ Plan Básico — $5/mes
                </button>
                <button onClick={() => handleSubscribe('pro')} className="relative z-10 w-full py-3 bg-white text-gray-900 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-lg">
                  👑 Plan Pro — $15/mes
                </button>
              </div>
            ) : (
              <div className="mt-4">
                <p className="relative z-10 text-green-300 font-semibold flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  ¡Suscripción activa!
                </p>
              </div>
            )}
          </div>

          {/* Funciones Premium */}
          <div className={`p-8 rounded-3xl shadow-2xl border transition-all duration-300 ${isActive ? 'bg-white dark:bg-gray-800 border-green-500 dark:border-green-400' : 'bg-gray-100 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'}`}>
            <h2 className="text-2xl font-bold mb-6 flex items-center text-gray-900 dark:text-white">
              <span className="mr-2">✨</span> Funciones {isActive ? (isPro ? 'Pro' : 'Básicas') : 'Premium'}
            </h2>

            {isActive ? (
              <ul className="space-y-4 text-gray-700 dark:text-gray-300">
                <li className="flex items-center font-medium">
                  <svg className="w-6 h-6 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  Acceso a la plataforma completa
                </li>
                <li className="flex items-center font-medium">
                  <svg className="w-6 h-6 text-green-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  Soporte por correo
                </li>

                {isPro ? (
                  <>
                    <li className="flex items-center font-medium">
                      <svg className="w-6 h-6 text-purple-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                      Generador de Contenido IA
                    </li>
                    <li className="flex items-center font-medium">
                      <svg className="w-6 h-6 text-purple-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                      Análisis Avanzados
                    </li>
                    <li className="flex items-center font-medium">
                      <svg className="w-6 h-6 text-purple-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                      Soporte Prioritario 24/7
                    </li>
                  </>
                ) : isBasic ? (
                  <li className="mt-4 flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 rounded-xl p-3">
                    <span>👑</span>
                    <span>Mejora al <strong>Plan Pro</strong> para desbloquear IA, Análisis Avanzados y Soporte 24/7.</span>
                  </li>
                ) : null}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-center bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600">
                <div className="bg-gray-200 dark:bg-gray-800 p-3 rounded-full mb-3">
                  <svg className="w-8 h-8 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8V7z"></path></svg>
                </div>
                <p className="text-gray-600 dark:text-gray-300 font-bold">Contenido Bloqueado</p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-1 px-4">Elige un plan para acceder a estas funciones.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
