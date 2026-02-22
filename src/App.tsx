import { useState } from 'react';
import { LayoutDashboard, Users, Package, Truck, ShoppingCart, ShoppingBag, TrendingUp, TrendingDown, MessageCircle, Menu, X } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { Clientes } from './components/Clientes';
import { Produtos } from './components/Produtos';
import { Fornecedores } from './components/Fornecedores';
import { Vendas } from './components/Vendas';
import { Compras } from './components/Compras';
import { ContasReceber } from './components/ContasReceber';
import { ContasPagar } from './components/ContasPagar';
import { WhatsAppTemplates } from './components/WhatsAppTemplates';

type Page = 'dashboard' | 'clientes' | 'produtos' | 'fornecedores' | 'vendas' | 'compras' | 'contasReceber' | 'contasPagar' | 'whatsapp';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'vendas' as Page, label: 'Vendas', icon: ShoppingCart },
    { id: 'compras' as Page, label: 'Compras', icon: ShoppingBag },
    { id: 'contasReceber' as Page, label: 'Contas a Receber', icon: TrendingUp },
    { id: 'contasPagar' as Page, label: 'Contas a Pagar', icon: TrendingDown },
    { id: 'whatsapp' as Page, label: 'WhatsApp', icon: MessageCircle },
    { id: 'clientes' as Page, label: 'Clientes', icon: Users },
    { id: 'produtos' as Page, label: 'Produtos', icon: Package },
    { id: 'fornecedores' as Page, label: 'Fornecedores', icon: Truck },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'clientes':
        return <Clientes />;
      case 'produtos':
        return <Produtos />;
      case 'fornecedores':
        return <Fornecedores />;
      case 'vendas':
        return <Vendas />;
      case 'compras':
        return <Compras />;
      case 'contasReceber':
        return <ContasReceber />;
      case 'contasPagar':
        return <ContasPagar />;
      case 'whatsapp':
        return <WhatsAppTemplates />;
      default:
        return <Dashboard />;
    }
  };

  const handleMenuClick = (pageId: Page) => {
    setCurrentPage(pageId);
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      <nav className="bg-gradient-to-r from-gray-800 to-gray-900 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg shadow-md">
                <ShoppingBag className="text-gray-800" size={24} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  PR Variedades
                </h1>
                <p className="text-xs text-gray-300 hidden sm:block">Sistema de Gestão</p>
              </div>
            </div>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white transition"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 relative">
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-white shadow-2xl
          transform transition-transform duration-300 ease-in-out
          ${menuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          mt-16 lg:mt-0
        `}>
          <nav className="py-4 h-full overflow-y-auto">
            <div className="px-4 mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Menu Principal</p>
            </div>
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item.id)}
                  className={`w-full flex items-center gap-3 px-6 py-3 text-left transition-all ${
                    currentPage === item.id
                      ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 border-l-4 border-blue-600 shadow-sm'
                      : 'text-gray-700 hover:bg-gray-50 border-l-4 border-transparent'
                  }`}
                >
                  <Icon size={20} className={currentPage === item.id ? 'text-blue-600' : 'text-gray-400'} />
                  <span className="font-medium text-sm">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {menuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden mt-16"
            onClick={() => setMenuOpen(false)}
          />
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            {renderPage()}
          </div>
        </main>
      </div>

      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs sm:text-sm">
            Desenvolvido por Carlos Freitas • © 2026
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
