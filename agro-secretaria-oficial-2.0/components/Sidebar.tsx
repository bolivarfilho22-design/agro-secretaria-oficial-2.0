import React from 'react';
import { LayoutDashboard, PlusCircle, FileText, Tractor, Users } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, toggleSidebar }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Painel Geral', icon: <LayoutDashboard size={20} /> },
    { id: 'farmers', label: 'Agricultores', icon: <Users size={20} /> },
    { id: 'new_service', label: 'Novo Serviço', icon: <PlusCircle size={20} /> },
    { id: 'services', label: 'Gerenciar Serviços', icon: <Tractor size={20} /> },
    { id: 'reports', label: 'Relatórios', icon: <FileText size={20} /> },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-emerald-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-emerald-800 flex items-center space-x-3">
             <div className="bg-white p-2 rounded-lg shadow-sm">
                <Tractor className="text-emerald-900" size={24} />
             </div>
             <div>
               <h1 className="text-xl font-bold tracking-tight">AgroGestão</h1>
               <p className="text-xs text-emerald-200">Prefeitura de Araruna</p>
             </div>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                  activeTab === item.id 
                    ? 'bg-white text-emerald-900 shadow-md font-bold' 
                    : 'text-emerald-100 hover:bg-emerald-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-emerald-800">
            <div className="bg-emerald-800 rounded-xl p-4 shadow-inner">
              <p className="text-xs text-emerald-200 mb-1">Suporte Técnico</p>
              <p className="text-sm font-medium text-white">Sec. de Agricultura</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};