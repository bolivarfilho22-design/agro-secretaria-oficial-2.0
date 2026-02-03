import React from 'react';

export type ServiceStatus = 'Pendente' | 'Em Andamento' | 'Concluido';

export interface Farmer {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  address: string;
  reference: string;
  registrationDate: string; // When the person was registered
}

export interface ServiceRequest {
  id: string;
  farmerId: string; // Link to the farmer
  farmerName: string; // Snapshot for easier display/reporting
  cpf: string; // Snapshot
  address: string; // Snapshot (in case they move, the service record stays at old address)
  reference: string;
  
  serviceType: string;
  status: ServiceStatus;
  
  requestDate: string; // Date the service was requested
  sentDate: string | null; // Data enviada a maquina / Conclusão da etapa
  completionDate: string | null; // Data de conclusão final
  observations: string;

  // Novos campos
  machineOperator?: string;
  machineOwnership?: 'Própria' | 'Alugada';
}

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

export interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}