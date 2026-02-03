import React from 'react';
import { ServiceRequest } from '../types';
import { Users, CheckCircle, Clock, Tractor, Calendar } from 'lucide-react';

interface DashboardProps {
  requests: ServiceRequest[];
}

export const Dashboard: React.FC<DashboardProps> = ({ requests }) => {
  const total = requests.length;
  const completed = requests.filter(r => r.status === 'Concluido').length;
  const pending = requests.filter(r => r.status === 'Pendente').length;
  const inProgress = requests.filter(r => r.status === 'Em Andamento').length;

  const stats = [
    { title: 'Total de Solicitações', value: total, icon: <Users size={24} />, color: 'bg-blue-500', subColor: 'bg-blue-100', textColor: 'text-blue-600' },
    { title: 'Serviços Concluídos', value: completed, icon: <CheckCircle size={24} />, color: 'bg-emerald-500', subColor: 'bg-emerald-100', textColor: 'text-emerald-600' },
    { title: 'Aguardando Atendimento', value: pending, icon: <Clock size={24} />, color: 'bg-amber-500', subColor: 'bg-amber-100', textColor: 'text-amber-600' },
    { title: 'Máquinas em Campo', value: inProgress, icon: <Tractor size={24} />, color: 'bg-indigo-500', subColor: 'bg-indigo-100', textColor: 'text-indigo-600' },
  ];

  const recentRequests = [...requests].sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime()).slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Painel de Controle</h2>
        <p className="text-gray-500">Visão geral dos serviços de corte de terra</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-start justify-between transition-transform hover:scale-[1.02]">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
              <h3 className="text-3xl font-bold text-gray-800">{stat.value}</h3>
            </div>
            <div className={`p-3 rounded-lg ${stat.subColor} ${stat.textColor}`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center">
            <Calendar className="mr-2 text-gray-400" size={20} />
            Últimas Solicitações
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b">
                <tr>
                  <th className="py-3 px-4">Agricultor</th>
                  <th className="py-3 px-4">Localidade</th>
                  <th className="py-3 px-4">Data</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentRequests.map(req => (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-800">{req.farmerName}</td>
                    <td className="py-3 px-4 text-gray-600">{req.address}</td>
                    <td className="py-3 px-4 text-gray-600">{new Date(req.requestDate).toLocaleDateString('pt-BR')}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${req.status === 'Concluido' ? 'bg-emerald-100 text-emerald-800' : 
                          req.status === 'Em Andamento' ? 'bg-blue-100 text-blue-800' : 
                          'bg-amber-100 text-amber-800'}`}>
                        {req.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentRequests.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-400">Nenhuma solicitação recente.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-800 mb-4">Acesso Rápido</h3>
          <div className="space-y-3">
             <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                <h4 className="font-semibold text-emerald-800 mb-1">Média de Atendimentos</h4>
                <p className="text-sm text-emerald-600">
                    {total > 0 ? Math.round((completed / total) * 100) : 0}% das solicitações foram concluídas.
                </p>
             </div>
             <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <h4 className="font-semibold text-blue-800 mb-1">Regiões Ativas</h4>
                <p className="text-sm text-blue-600">Verifique o mapa de calor das localidades na aba de relatórios.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};