import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { RequestForm } from './pages/RequestForm';
import { RequestList } from './pages/RequestList';
import { FarmerList } from './pages/FarmerList';
import { ServiceRequest } from './types';
import { Menu } from 'lucide-react';
import { useFarmers } from './hooks/useFarmers';
import { useServiceRequests } from './hooks/useServiceRequests';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<ServiceRequest | null>(null);

  // Use Supabase hooks
  const { farmers, loading: farmersLoading, error: farmersError, addFarmer, updateFarmer, deleteFarmer } = useFarmers();
  const { requests, loading: requestsLoading, error: requestsError, addRequest, updateRequest, deleteRequest } = useServiceRequests();

  // Display errors if any
  if (farmersError) {
    console.error('Farmers error:', farmersError);
  }
  if (requestsError) {
    console.error('Requests error:', requestsError);
  }

  // Farmer Handlers
  const handleSaveFarmer = async (farmer: any) => {
    try {
      if (farmer.id && farmers.some(f => f.id === farmer.id)) {
        await updateFarmer(farmer.id, farmer);
      } else {
        await addFarmer(farmer);
      }
    } catch (error) {
      console.error('Error saving farmer:', error);
      alert('Erro ao salvar agricultor. Tente novamente.');
    }
  };

  const handleDeleteFarmer = async (id: string) => {
    try {
      await deleteFarmer(id);
    } catch (error) {
      console.error('Error deleting farmer:', error);
      alert('Erro ao deletar agricultor. Tente novamente.');
    }
  };

  // Request Handlers
  const handleSaveRequest = async (request: ServiceRequest) => {
    try {
      if (editingRequest) {
        await updateRequest(request.id, request);
      } else {
        await addRequest(request);
      }
      setEditingRequest(null);
      setActiveTab('services'); // Redirect to services list
    } catch (error) {
      console.error('Error saving request:', error);
      alert('Erro ao salvar solicitação. Tente novamente.');
    }
  };

  const handleEditRequest = (request: ServiceRequest) => {
    setEditingRequest(request);
    setActiveTab('new_service');
  };

  const handleDeleteRequest = async (id: string) => {
    try {
      await deleteRequest(id);
    } catch (error) {
      console.error('Error deleting request:', error);
      alert('Erro ao deletar solicitação. Tente novamente.');
    }
  };

  const handleStatusChange = async (id: string, newStatus: ServiceRequest['status'], date?: string) => {
    try {
      const request = requests.find(r => r.id === id);
      if (!request) return;

      await updateRequest(id, {
        status: newStatus,
        sentDate: newStatus === 'Concluido' && date ? date : request.sentDate
      });
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Erro ao atualizar status. Tente novamente.');
    }
  };

  const isLoading = farmersLoading || requestsLoading;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'new_service') setEditingRequest(null);
        }}
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <header className="bg-emerald-900 shadow-md lg:hidden h-16 flex items-center px-4 justify-between z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="text-white hover:bg-emerald-800 p-2 rounded-lg transition">
            <Menu size={24} />
          </button>
          <span className="font-bold text-lg text-white tracking-wide">AgroGestão</span>
          <div className="w-10"></div> {/* Spacer to balance the menu button */}
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            {isLoading && (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
              </div>
            )}

            {!isLoading && (
              <>
                {activeTab === 'dashboard' && <Dashboard requests={requests} />}

                {activeTab === 'farmers' && (
                  <FarmerList
                    farmers={farmers}
                    requests={requests}
                    onSaveFarmer={handleSaveFarmer}
                    onDeleteFarmer={handleDeleteFarmer}
                    onSaveService={handleSaveRequest}
                  />
                )}

                {activeTab === 'new_service' && (
                  <RequestForm
                    onSave={handleSaveRequest}
                    onCancel={() => {
                      setEditingRequest(null);
                      setActiveTab('services');
                    }}
                    existingRequest={editingRequest}
                    farmers={farmers}
                    onRequestNewFarmer={() => setActiveTab('farmers')}
                  />
                )}

                {(activeTab === 'services' || activeTab === 'reports') && (
                  <RequestList
                    requests={requests}
                    onEdit={handleEditRequest}
                    onDelete={handleDeleteRequest}
                    onStatusChange={handleStatusChange}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;