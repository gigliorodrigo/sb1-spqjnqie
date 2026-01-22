import { useState, useEffect } from 'react';
import { LogOut, Store, Gamepad2, List, Bell, History } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/Button';
import { RestaurantesSection } from './sections/RestaurantesSection';
import { JogosGlobaisSection } from './sections/JogosGlobaisSection';
import { JogosPorRestauranteSection } from './sections/JogosPorRestauranteSection';
import { PedidosSection } from './sections/PedidosSection';
import { HistoricoSection } from './sections/HistoricoSection';

export function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('restaurantes');
  const { user, isAdmin, loading, logoutAdmin } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      window.location.href = '/admin';
    }
  }, [user, isAdmin, loading]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    await logoutAdmin();
    window.location.href = '/';
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  if (!user || !isAdmin) {
    return null;
  }

  const menuItems = [
    { id: 'restaurantes', label: 'Restaurantes', icon: Store },
    { id: 'jogos', label: 'Catálogo Global', icon: Gamepad2 },
    { id: 'jogos-restaurante', label: 'Jogos por Restaurante', icon: List },
    { id: 'pedidos', label: 'Pedidos', icon: Bell },
    { id: 'historico', label: 'Histórico', icon: History },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="flex items-center justify-between px-6 py-4">
          <img src="/casa_do_ludo.png" alt="Casa do Ludo" className="h-12" />
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {currentTime.toLocaleString('pt-BR')}
            </span>
            <Button onClick={handleLogout} variant="secondary">
              <LogOut size={20} className="mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 bg-white min-h-screen border-r p-4">
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    activeSection === item.id
                      ? 'bg-[#EE2020] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6">
          {activeSection === 'restaurantes' && <RestaurantesSection />}
          {activeSection === 'jogos' && <JogosGlobaisSection />}
          {activeSection === 'jogos-restaurante' && <JogosPorRestauranteSection />}
          {activeSection === 'pedidos' && <PedidosSection />}
          {activeSection === 'historico' && <HistoricoSection />}
        </main>
      </div>
    </div>
  );
}
