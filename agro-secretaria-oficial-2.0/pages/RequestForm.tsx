import React, { useState, useEffect } from 'react';
import { ServiceRequest, Farmer } from '../types';
import { Save, X, Calendar, MapPin, User, FileText, Search, Plus, Tractor } from 'lucide-react';

interface RequestFormProps {
  existingRequest?: ServiceRequest | null;
  farmers: Farmer[]; // Pass available farmers
  onSave: (request: ServiceRequest) => void;
  onCancel: () => void;
  onRequestNewFarmer: () => void; // Callback to go to farmer creation
}

export const RequestForm: React.FC<RequestFormProps> = ({ existingRequest, farmers, onSave, onCancel, onRequestNewFarmer }) => {
  // If editing, we have a farmer. If new, we need to select one.
  const [selectedFarmerId, setSelectedFarmerId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const [formData, setFormData] = useState<Partial<ServiceRequest>>({
    status: 'Pendente',
    serviceType: 'Corte de Terra',
    requestDate: new Date().toISOString().split('T')[0],
    machineOwnership: 'Própria'
  });

  useEffect(() => {
    if (existingRequest) {
      setFormData(existingRequest);
      setSelectedFarmerId(existingRequest.farmerId);
      // Pre-fill search term with farmer name for visual clarity
      setSearchTerm(existingRequest.farmerName);
    }
  }, [existingRequest]);

  // Find the full farmer object based on selection
  const selectedFarmer = farmers.find(f => f.id === selectedFarmerId);

  // Filter for dropdown
  const filteredFarmers = farmers.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.cpf.includes(searchTerm)
  );

  const handleSelectFarmer = (farmer: Farmer) => {
    setSelectedFarmerId(farmer.id);
    setSearchTerm(farmer.name);
    setShowDropdown(false);
    
    // Auto-fill location data from farmer profile (can be edited for this specific request if needed)
    setFormData(prev => ({
        ...prev,
        address: farmer.address,
        reference: farmer.reference
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFarmerId) {
        alert("Selecione um agricultor cadastrado.");
        return;
    }
    
    // We snapshot the farmer details into the request so reports remain valid even if farmer is deleted later
    const farmerSnapshot = farmers.find(f => f.id === selectedFarmerId);
    if (!farmerSnapshot) return;

    const request: ServiceRequest = {
      id: existingRequest ? existingRequest.id : crypto.randomUUID(),
      farmerId: selectedFarmerId,
      farmerName: farmerSnapshot.name,
      cpf: farmerSnapshot.cpf,
      address: formData.address || farmerSnapshot.address, // Use form address if edited, else default
      reference: formData.reference || farmerSnapshot.reference,
      
      serviceType: formData.serviceType || 'Corte de Terra',
      status: formData.status || 'Pendente',
      requestDate: formData.requestDate || new Date().toISOString().split('T')[0],
      sentDate: formData.sentDate || null,
      completionDate: formData.completionDate || null,
      observations: formData.observations || '',
      machineOperator: formData.machineOperator || '',
      machineOwnership: formData.machineOwnership || 'Própria',
    };
    onSave(request);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden max-w-4xl mx-auto animate-fade-in-up">
      <div className="bg-slate-50 border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-800">
          {existingRequest ? 'Editar Solicitação' : 'Nova Solicitação de Serviço'}
        </h2>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* Section: Seleção do Agricultor */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
          <h3 className="text-sm font-semibold text-blue-800 uppercase tracking-wider mb-4 flex items-center">
            <User size={16} className="mr-2" /> Selecionar Agricultor
          </h3>
          
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar por Nome ou CPF</label>
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Digite para buscar..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setShowDropdown(true);
                            if (e.target.value === '') setSelectedFarmerId('');
                        }}
                        onFocus={() => setShowDropdown(true)}
                    />
                    
                    {/* Dropdown Results */}
                    {showDropdown && searchTerm && (
                        <div className="absolute z-10 w-full bg-white mt-1 border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                            {filteredFarmers.length > 0 ? (
                                filteredFarmers.map(farmer => (
                                    <div 
                                        key={farmer.id}
                                        onClick={() => handleSelectFarmer(farmer)}
                                        className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-0"
                                    >
                                        <div className="font-medium text-gray-800">{farmer.name}</div>
                                        <div className="text-xs text-gray-500">CPF: {farmer.cpf} | {farmer.address}</div>
                                    </div>
                                ))
                            ) : (
                                <div className="px-4 py-3 text-gray-500 text-sm">Nenhum agricultor encontrado.</div>
                            )}
                        </div>
                    )}
                </div>
                {!existingRequest && (
                    <button 
                        type="button"
                        onClick={onRequestNewFarmer}
                        className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition flex items-center whitespace-nowrap"
                        title="Cadastrar novo agricultor"
                    >
                        <Plus size={18} className="mr-1" /> Novo
                    </button>
                )}
            </div>
            
            {/* Selected Farmer Summary */}
            {selectedFarmer && (
                <div className="mt-3 p-3 bg-white rounded border border-blue-200 flex flex-col md:flex-row gap-4 text-sm">
                    <div><span className="font-semibold text-gray-600">CPF:</span> {selectedFarmer.cpf}</div>
                    <div><span className="font-semibold text-gray-600">Telefone:</span> {selectedFarmer.phone}</div>
                    <div><span className="font-semibold text-gray-600">Endereço Cadastro:</span> {selectedFarmer.address}</div>
                </div>
            )}
          </div>
        </div>

        {/* Section: Detalhes do Serviço */}
        <div>
          <h3 className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-4 flex items-center">
            <MapPin size={16} className="mr-2" /> Detalhes do Serviço
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Localidade do Serviço *</label>
              <input
                type="text"
                name="address"
                value={formData.address || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ponto de Referência</label>
              <input
                type="text"
                name="reference"
                value={formData.reference || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Serviço</label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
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
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
              >
                <option value="Pendente">Pendente</option>
                <option value="Em Andamento">Em Andamento / Enviado</option>
                <option value="Concluido">Concluído</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section: Dados da Máquina */}
        <div>
           <h3 className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-4 flex items-center">
             <Tractor size={16} className="mr-2" /> Dados da Máquina
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Condutor</label>
                <input
                  type="text"
                  name="machineOperator"
                  value={formData.machineOperator || ''}
                  onChange={handleChange}
                  placeholder="Nome do operador da máquina"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Propriedade da Máquina</label>
                <select
                  name="machineOwnership"
                  value={formData.machineOwnership || 'Própria'}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="Própria">Própria (Prefeitura)</option>
                  <option value="Alugada">Alugada</option>
                </select>
              </div>
           </div>
        </div>

        <hr className="border-gray-100" />

        {/* Section: Datas e Controle */}
        <div>
          <h3 className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-4 flex items-center">
            <Calendar size={16} className="mr-2" /> Datas de Controle
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data da Solicitação</label>
              <input
                type="date"
                name="requestDate"
                value={formData.requestDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Envio Máquina/Conclusão</label>
              <input
                type="date"
                name="sentDate"
                value={formData.sentDate || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            {/* Campo Data de Conclusão Final removido */}
          </div>
        </div>

         {/* Section: Observações */}
        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
             <FileText size={16} className="mr-1"/> Observações do Serviço
           </label>
           <textarea
             name="observations"
             value={formData.observations || ''}
             onChange={handleChange}
             rows={3}
             className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
             placeholder="Detalhes adicionais sobre o serviço..."
           />
        </div>

        <div className="flex justify-end pt-4 space-x-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow-md shadow-emerald-200 font-medium flex items-center transition"
          >
            <Save size={18} className="mr-2" />
            Salvar Solicitação
          </button>
        </div>
      </form>
    </div>
  );
};