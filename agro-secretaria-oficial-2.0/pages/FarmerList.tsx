import React, { useState } from 'react';
import { Farmer, ServiceRequest } from '../types';
import { Search, Plus, Edit2, Trash2, MapPin, Phone, User, Eye, X, History, Calendar, CheckCircle, Tractor, FileText, LayoutList } from 'lucide-react';

interface FarmerListProps {
  farmers: Farmer[];
  requests: ServiceRequest[]; // Added requests to show history
  onSaveFarmer: (farmer: Farmer) => void;
  onDeleteFarmer: (id: string) => void;
  onSaveService: (request: ServiceRequest) => void; // New prop to save service directly
}

export const FarmerList: React.FC<FarmerListProps> = ({ farmers, requests, onSaveFarmer, onDeleteFarmer, onSaveService }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [viewingFarmer, setViewingFarmer] = useState<Farmer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form State
  const [activeFormTab, setActiveFormTab] = useState<'farmer' | 'service'>('farmer');
  const [currentFarmer, setCurrentFarmer] = useState<Partial<Farmer>>({});
  const [includeService, setIncludeService] = useState(false);
  const [currentService, setCurrentService] = useState<Partial<ServiceRequest>>({
    status: 'Pendente',
    serviceType: 'Corte de Terra',
    requestDate: new Date().toISOString().split('T')[0],
    machineOwnership: 'Própria'
  });

  const filteredFarmers = farmers.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.cpf.includes(searchTerm)
  );

  const handleEdit = (farmer: Farmer) => {
    setCurrentFarmer(farmer);
    setIncludeService(false); // Don't auto-open service on edit usually
    setCurrentService({
        status: 'Pendente',
        serviceType: 'Corte de Terra',
        requestDate: new Date().toISOString().split('T')[0],
        address: farmer.address, // Pre-fill
        reference: farmer.reference,
        machineOwnership: 'Própria'
    });
    setActiveFormTab('farmer');
    setIsEditing(true);
    setViewingFarmer(null);
  };

  const handleView = (farmer: Farmer) => {
    setViewingFarmer(farmer);
    setIsEditing(false);
  };

  const handleAddNew = () => {
    setCurrentFarmer({
      registrationDate: new Date().toISOString().split('T')[0]
    });
    setCurrentService({
        status: 'Pendente',
        serviceType: 'Corte de Terra',
        requestDate: new Date().toISOString().split('T')[0],
        machineOwnership: 'Própria'
    });
    setIncludeService(true); // Default to encouraging a service add
    setActiveFormTab('farmer');
    setIsEditing(true);
    setViewingFarmer(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentFarmer.name || !currentFarmer.cpf) {
      alert("Nome e CPF do agricultor são obrigatórios");
      setActiveFormTab('farmer');
      return;
    }

    const farmerId = currentFarmer.id || crypto.randomUUID();

    // 1. Save Farmer
    const farmerToSave: Farmer = {
      id: farmerId,
      name: currentFarmer.name || '',
      cpf: currentFarmer.cpf || '',
      phone: currentFarmer.phone || '',
      address: currentFarmer.address || '',
      reference: currentFarmer.reference || '',
      registrationDate: currentFarmer.registrationDate || new Date().toISOString().split('T')[0],
    };
    onSaveFarmer(farmerToSave);

    // 2. Save Service (if enabled)
    if (includeService) {
        const serviceToSave: ServiceRequest = {
            id: crypto.randomUUID(),
            farmerId: farmerId,
            farmerName: farmerToSave.name,
            cpf: farmerToSave.cpf,
            address: currentService.address || farmerToSave.address, // Fallback to farmer address
            reference: currentService.reference || farmerToSave.reference,
            serviceType: currentService.serviceType || 'Corte de Terra',
            status: currentService.status || 'Pendente',
            requestDate: currentService.requestDate || new Date().toISOString().split('T')[0],
            sentDate: currentService.sentDate || null,
            completionDate: currentService.completionDate || null,
            observations: currentService.observations || '',
            machineOperator: currentService.machineOperator || '',
            machineOwnership: currentService.machineOwnership || 'Própria',
        };
        onSaveService(serviceToSave);
    }

    setIsEditing(false);
    setCurrentFarmer({});
    setCurrentService({});
  };

  const handleFarmerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentFarmer({ ...currentFarmer, [e.target.name]: e.target.value });
    // Auto-update service address if user hasn't typed in service tab yet
    if (e.target.name === 'address' && includeService) {
         setCurrentService(prev => ({...prev, address: e.target.value}));
    }
    if (e.target.name === 'reference' && includeService) {
         setCurrentService(prev => ({...prev, reference: e.target.value}));
    }
  };

  const handleServiceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setCurrentService({ ...currentService, [e.target.name]: e.target.value });
  };

  // --- View: Farmer Details & History ---
  if (viewingFarmer) {
    const history = requests.filter(req => req.farmerId === viewingFarmer.id).sort((a,b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
    const totalServices = history.length;
    const completedServices = history.filter(h => h.status === 'Concluido').length;

    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden animate-fade-in-up">
        {/* Header Details */}
        <div className="bg-slate-800 text-white px-6 py-6 flex justify-between items-start">
           <div>
             <div className="flex items-center space-x-3 mb-2">
               <div className="bg-emerald-500 p-2 rounded-full">
                 <User size={24} className="text-white" />
               </div>
               <div>
                  <h2 className="text-2xl font-bold">{viewingFarmer.name}</h2>
                  <p className="text-slate-300 text-sm">Cadastrado em: {new Date(viewingFarmer.registrationDate).toLocaleDateString('pt-BR')}</p>
               </div>
             </div>
           </div>
           <button onClick={() => setViewingFarmer(null)} className="text-slate-400 hover:text-white transition">
             <X size={24} />
           </button>
        </div>

        <div className="p-6">
           {/* Personal Info Grid */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                 <p className="text-xs text-gray-500 uppercase font-semibold">CPF</p>
                 <p className="font-medium text-gray-800">{viewingFarmer.cpf}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                 <p className="text-xs text-gray-500 uppercase font-semibold">Telefone</p>
                 <p className="font-medium text-gray-800">{viewingFarmer.phone || 'Não informado'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                 <p className="text-xs text-gray-500 uppercase font-semibold">Endereço</p>
                 <p className="font-medium text-gray-800">{viewingFarmer.address}</p>
                 {viewingFarmer.reference && <p className="text-xs text-gray-500 mt-1">Ref: {viewingFarmer.reference}</p>}
              </div>
           </div>

           {/* Stats Summary */}
           <div className="flex space-x-4 mb-6">
              <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium border border-blue-100 flex items-center">
                 <History size={16} className="mr-2" />
                 Total de Serviços: {totalServices}
              </div>
              <div className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium border border-emerald-100 flex items-center">
                 <CheckCircle size={16} className="mr-2" />
                 Concluídos: {completedServices}
              </div>
           </div>

           {/* History Table */}
           <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
             <Calendar size={20} className="mr-2 text-emerald-600" /> Histórico de Serviços
           </h3>
           
           <div className="overflow-hidden border border-gray-200 rounded-lg">
             <table className="w-full text-sm text-left">
               <thead className="bg-gray-50 text-gray-600 font-medium">
                 <tr>
                   <th className="py-3 px-4">Data Sol.</th>
                   <th className="py-3 px-4">Tipo Serviço</th>
                   <th className="py-3 px-4">Local Execução</th>
                   <th className="py-3 px-4">Status</th>
                   <th className="py-3 px-4">Envio/Conclusão</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {history.map(req => (
                   <tr key={req.id} className="hover:bg-gray-50">
                     <td className="py-3 px-4">{new Date(req.requestDate).toLocaleDateString('pt-BR')}</td>
                     <td className="py-3 px-4 font-medium">{req.serviceType}</td>
                     <td className="py-3 px-4">{req.address}</td>
                     <td className="py-3 px-4">
                       <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium
                          ${req.status === 'Concluido' ? 'bg-emerald-100 text-emerald-800' : 
                            req.status === 'Em Andamento' ? 'bg-blue-100 text-blue-800' : 
                            'bg-amber-100 text-amber-800'}`}>
                          {req.status}
                       </span>
                     </td>
                     <td className="py-3 px-4">
                        {req.sentDate ? new Date(req.sentDate).toLocaleDateString('pt-BR') : '-'}
                     </td>
                   </tr>
                 ))}
                 {history.length === 0 && (
                   <tr>
                     <td colSpan={5} className="py-8 text-center text-gray-400">Nenhum serviço registrado para este agricultor.</td>
                   </tr>
                 )}
               </tbody>
             </table>
           </div>
        </div>
        
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end">
           <button onClick={() => setViewingFarmer(null)} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium shadow-sm">
             Voltar para Lista
           </button>
        </div>
      </div>
    );
  }

  // --- View: Form (Add/Edit) with Tabs ---
  if (isEditing) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden max-w-4xl mx-auto animate-fade-in-up">
        <div className="bg-emerald-50 border-b border-emerald-100 px-6 py-4 flex justify-between items-center">
          <h2 className="text-lg font-bold text-emerald-800">
            {currentFarmer.id ? 'Editar Agricultor' : 'Novo Cadastro Completo'}
          </h2>
        </div>

        {/* Custom Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50">
            <button
                type="button"
                onClick={() => setActiveFormTab('farmer')}
                className={`flex-1 py-3 text-sm font-medium text-center transition-colors flex items-center justify-center ${
                    activeFormTab === 'farmer' 
                    ? 'bg-white text-emerald-600 border-t-2 border-emerald-500' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
            >
                <User size={16} className="mr-2" /> Dados Pessoais
            </button>
            <button
                type="button"
                onClick={() => {
                    setIncludeService(true);
                    setActiveFormTab('service');
                }}
                className={`flex-1 py-3 text-sm font-medium text-center transition-colors flex items-center justify-center ${
                    activeFormTab === 'service' 
                    ? 'bg-white text-blue-600 border-t-2 border-blue-500' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
            >
                <Tractor size={16} className="mr-2" /> 
                {includeService ? 'Solicitação de Serviço' : 'Incluir Serviço'}
            </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          
          {/* TAB 1: Farmer Data */}
          <div className={activeFormTab === 'farmer' ? 'block space-y-4' : 'hidden'}>
              <div className="mb-4 text-sm text-gray-500 bg-blue-50 p-3 rounded border border-blue-100">
                  Preencha os dados básicos do agricultor. Você pode adicionar um serviço na próxima aba.
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Nome Completo *</label>
                <input name="name" value={currentFarmer.name || ''} onChange={handleFarmerChange} className="w-full border p-2 rounded-lg" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">CPF *</label>
                  <input name="cpf" value={currentFarmer.cpf || ''} onChange={handleFarmerChange} className="w-full border p-2 rounded-lg" placeholder="000.000.000-00" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Telefone</label>
                  <input name="phone" value={currentFarmer.phone || ''} onChange={handleFarmerChange} className="w-full border p-2 rounded-lg" placeholder="(83) ..." />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Endereço / Localidade *</label>
                <input name="address" value={currentFarmer.address || ''} onChange={handleFarmerChange} className="w-full border p-2 rounded-lg" required />
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700">Ponto de Referência</label>
                <input name="reference" value={currentFarmer.reference || ''} onChange={handleFarmerChange} className="w-full border p-2 rounded-lg" />
              </div>
          </div>

          {/* TAB 2: Service Data */}
          <div className={activeFormTab === 'service' ? 'block space-y-6' : 'hidden'}>
             <div className="flex items-center justify-between mb-4 bg-gray-50 p-3 rounded border border-gray-200">
                <div className="flex items-center">
                    <input 
                        type="checkbox" 
                        id="includeService" 
                        checked={includeService} 
                        onChange={(e) => setIncludeService(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <label htmlFor="includeService" className="ml-2 text-sm font-medium text-gray-700">
                        Gerar solicitação de serviço junto com o cadastro
                    </label>
                </div>
             </div>

             {includeService && (
                 <div className="space-y-4 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Localidade do Serviço</label>
                          <input
                            type="text"
                            name="address"
                            value={currentService.address || ''}
                            onChange={handleServiceChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Ponto de Referência</label>
                          <input
                            type="text"
                            name="reference"
                            value={currentService.reference || ''}
                            onChange={handleServiceChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Serviço</label>
                          <select
                            name="serviceType"
                            value={currentService.serviceType}
                            onChange={handleServiceChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          >
                            <option value="Corte de Terra">Corte de Terra</option>
                            <option value="Gradagem">Gradagem</option>
                            <option value="Silagem">Silagem</option>
                            <option value="Carrada">Carrada</option>
                          </select>
                        </div>
                         <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Situação Atual</label>
                          <select
                            name="status"
                            value={currentService.status}
                            onChange={handleServiceChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          >
                            <option value="Pendente">Pendente</option>
                            <option value="Em Andamento">Em Andamento / Enviado</option>
                            <option value="Concluido">Concluído</option>
                          </select>
                        </div>

                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Condutor da Máquina</label>
                           <input
                            type="text"
                            name="machineOperator"
                            value={currentService.machineOperator || ''}
                            onChange={handleServiceChange}
                            placeholder="Nome do operador"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                           />
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-gray-700 mb-1">Máquina</label>
                           <select
                             name="machineOwnership"
                             value={currentService.machineOwnership || 'Própria'}
                             onChange={handleServiceChange}
                             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                           >
                             <option value="Própria">Própria (Prefeitura)</option>
                             <option value="Alugada">Alugada</option>
                           </select>
                        </div>
                    </div>

                    <hr className="border-gray-100" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Data da Solicitação</label>
                          <input
                            type="date"
                            name="requestDate"
                            value={currentService.requestDate}
                            onChange={handleServiceChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Data Envio Máquina/Conclusão</label>
                          <input
                            type="date"
                            name="sentDate"
                            value={currentService.sentDate || ''}
                            onChange={handleServiceChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                        {/* Campo Data de Conclusão Final removido */}
                    </div>

                    <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                         <FileText size={16} className="mr-1"/> Observações do Serviço
                       </label>
                       <textarea
                         name="observations"
                         value={currentService.observations || ''}
                         onChange={handleServiceChange}
                         rows={3}
                         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                         placeholder="Detalhes adicionais sobre o serviço..."
                       />
                    </div>
                 </div>
             )}
             {!includeService && (
                 <div className="text-center py-10 text-gray-400">
                     <LayoutList size={48} className="mx-auto mb-2 text-gray-300" />
                     <p>Ative a opção acima para incluir um serviço neste cadastro.</p>
                 </div>
             )}
          </div>

          <div className="flex justify-end gap-2 pt-6 border-t border-gray-100 mt-4">
            <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
            <button type="submit" className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-lg shadow-emerald-200">
                {includeService ? 'Salvar Agricultor e Serviço' : 'Salvar Cadastro'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // --- View: List ---
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Cadastro de Agricultores</h2>
          <p className="text-gray-500 text-sm">Gerencie os dados pessoais e visualize o histórico.</p>
        </div>
        <button onClick={handleAddNew} className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-lg shadow-emerald-200">
          <Plus size={18} className="mr-2" /> Novo Cadastro
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por Nome ou CPF..." 
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFarmers.map(farmer => (
          <div key={farmer.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col justify-between h-full">
            <div>
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 bg-emerald-100 rounded-full text-emerald-600">
                  <User size={20} />
                </div>
                <div className="flex space-x-1">
                  <button onClick={() => handleEdit(farmer)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Editar"><Edit2 size={16} /></button>
                  <button onClick={() => {if(confirm('Excluir agricultor e todo histórico?')) onDeleteFarmer(farmer.id)}} className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="Excluir"><Trash2 size={16} /></button>
                </div>
              </div>
              <h3 className="font-bold text-gray-800 truncate" title={farmer.name}>{farmer.name}</h3>
              <p className="text-sm text-gray-500 mb-4">{farmer.cpf}</p>
              
              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex items-center"><MapPin size={14} className="mr-2 text-gray-400" /> {farmer.address}</div>
                <div className="flex items-center"><Phone size={14} className="mr-2 text-gray-400" /> {farmer.phone || 'Sem telefone'}</div>
              </div>
            </div>
            
            <button 
              onClick={() => handleView(farmer)}
              className="w-full mt-2 py-2 border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg text-sm font-medium flex justify-center items-center transition"
            >
              <Eye size={16} className="mr-2" />
              Ver Detalhes e Histórico
            </button>
          </div>
        ))}
        {filteredFarmers.length === 0 && (
          <div className="col-span-full text-center py-10 text-gray-400">
            Nenhum agricultor encontrado.
          </div>
        )}
      </div>
    </div>
  );
};