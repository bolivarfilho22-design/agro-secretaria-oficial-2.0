import React, { useState } from 'react';
import { ServiceRequest } from '../types';
import { generatePDF } from '../utils/pdfGenerator';
import { Search, Printer, Edit2, Filter, Trash2, MapPin, CheckCircle } from 'lucide-react';

interface RequestListProps {
  requests: ServiceRequest[];
  onEdit: (request: ServiceRequest) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: ServiceRequest['status'], date?: string) => void;
}

export const RequestList: React.FC<RequestListProps> = ({ requests, onEdit, onDelete, onStatusChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLocality, setFilterLocality] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('todos');

  // Logic to filter data
  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      req.cpf.includes(searchTerm);
    const matchesLocality = req.address.toLowerCase().includes(filterLocality.toLowerCase());
    const matchesStatus = filterStatus === 'todos' || req.status === filterStatus;

    return matchesSearch && matchesLocality && matchesStatus;
  });

  // Count services per farmer in filtered view (for the history requirement)
  const getHistoryCount = (cpf: string) => {
    return requests.filter(r => r.cpf === cpf).length;
  };

  const handlePrint = () => {
    generatePDF(filteredRequests, 
      `Localidade: ${filterLocality || 'Todas'} | Status: ${filterStatus}`
    );
  };

  const handleCompleteClick = (id: string) => {
    const date = prompt("Informe a data de Envio/Conclusão (AAAA-MM-DD):", new Date().toISOString().split('T')[0]);
    if (date) {
      onStatusChange(id, 'Concluido', date);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-gray-800">Gerenciar Serviços</h2>
           <p className="text-gray-500 text-sm">Visualize, edite e finalize os cortes de terra solicitados.</p>
        </div>
        <button 
            onClick={handlePrint}
            className="flex items-center px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition shadow-lg shadow-slate-300"
        >
            <Printer size={18} className="mr-2" />
            Imprimir Relatório (PDF)
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar Nome ou CPF..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Filtrar por Localidade..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            value={filterLocality}
            onChange={(e) => setFilterLocality(e.target.value)}
           />
        </div>
        <div className="relative">
           <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
           <select
             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none appearance-none bg-white"
             value={filterStatus}
             onChange={(e) => setFilterStatus(e.target.value)}
           >
             <option value="todos">Todos os Status</option>
             <option value="Pendente">Pendente</option>
             <option value="Em Andamento">Em Andamento</option>
             <option value="Concluido">Concluído</option>
           </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-700 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-4 px-6">Agricultor / CPF</th>
                <th className="py-4 px-6">Localidade</th>
                <th className="py-4 px-6">Serviço</th>
                <th className="py-4 px-6 text-center">Histórico</th>
                <th className="py-4 px-6">Status / Datas</th>
                <th className="py-4 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredRequests.map((req) => (
                <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-medium text-gray-900">{req.farmerName}</div>
                    <div className="text-xs text-gray-500">{req.cpf}</div>
                    <div className="text-xs text-gray-400 mt-1">Req: {new Date(req.requestDate).toLocaleDateString('pt-BR')}</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-gray-700 flex items-center">
                        <MapPin size={14} className="mr-1 text-gray-400"/> {req.address}
                    </div>
                    {req.reference && <div className="text-xs text-gray-500 ml-5">{req.reference}</div>}
                  </td>
                  <td className="py-4 px-6">
                    <span className="inline-block bg-slate-100 text-slate-700 text-xs px-2 py-1 rounded border border-slate-200">
                        {req.serviceType}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="text-xs font-semibold bg-emerald-50 text-emerald-600 px-2 py-1 rounded-full border border-emerald-100">
                       {getHistoryCount(req.cpf)} Vez(es)
                    </span>
                  </td>
                  <td className="py-4 px-6">
                     <div className="space-y-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                            ${req.status === 'Concluido' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 
                            req.status === 'Em Andamento' ? 'bg-blue-100 text-blue-800 border-blue-200' : 
                            'bg-amber-100 text-amber-800 border-amber-200'}`}>
                            {req.status}
                        </span>
                        
                        {req.sentDate && (
                            <div className="text-xs text-blue-600 font-medium whitespace-nowrap">
                                Envio/Conc: {new Date(req.sentDate).toLocaleDateString('pt-BR')}
                            </div>
                        )}
                     </div>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    {req.status !== 'Concluido' && (
                        <button 
                            onClick={() => handleCompleteClick(req.id)}
                            className="text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 p-1.5 rounded transition" 
                            title="Concluir Serviço"
                        >
                            <CheckCircle size={18} />
                        </button>
                    )}
                    <button 
                        onClick={() => onEdit(req)}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-1.5 rounded transition" 
                        title="Editar"
                    >
                        <Edit2 size={18} />
                    </button>
                    <button 
                        onClick={() => { if(confirm('Tem certeza que deseja excluir?')) onDelete(req.id) }}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition"
                        title="Excluir"
                    >
                        <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRequests.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    Nenhum registro encontrado com os filtros atuais.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};