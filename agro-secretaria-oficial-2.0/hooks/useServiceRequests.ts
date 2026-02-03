import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { ServiceRequest } from '../types';

export function useServiceRequests() {
    const [requests, setRequests] = useState<ServiceRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch service requests from Supabase
    const fetchRequests = async () => {
        try {
            setLoading(true);
            setError(null);

            const { data, error: fetchError } = await supabase
                .from('service_requests')
                .select('*')
                .order('created_at', { ascending: false });

            if (fetchError) throw fetchError;

            // Transform database format to app format
            const transformedRequests: ServiceRequest[] = (data || []).map(request => ({
                id: request.id,
                farmerId: request.farmer_id || '',
                farmerName: request.farmer_name,
                cpf: request.cpf,
                address: request.address,
                reference: request.reference,
                serviceType: request.service_type,
                status: request.status as any,
                requestDate: request.request_date,
                sentDate: request.sent_date,
                completionDate: request.completion_date,
                observations: request.observations || '',
                machineOperator: request.machine_operator || undefined,
                machineOwnership: request.machine_ownership as any || undefined,
            }));

            setRequests(transformedRequests);
        } catch (err) {
            console.error('Error fetching service requests:', err);
            setError(err instanceof Error ? err.message : 'Erro ao carregar solicitações');
        } finally {
            setLoading(false);
        }
    };

    // Add new service request
    const addRequest = async (request: Omit<ServiceRequest, 'id'>) => {
        try {
            setError(null);

            const { data, error: insertError } = await supabase
                .from('service_requests')
                .insert([{
                    farmer_id: request.farmerId || null,
                    farmer_name: request.farmerName,
                    cpf: request.cpf,
                    address: request.address,
                    reference: request.reference,
                    service_type: request.serviceType,
                    status: request.status,
                    request_date: request.requestDate,
                    sent_date: request.sentDate,
                    completion_date: request.completionDate,
                    observations: request.observations || '',
                    machine_operator: request.machineOperator || null,
                    machine_ownership: request.machineOwnership || null,
                }])
                .select()
                .single();

            if (insertError) throw insertError;

            // Add to local state
            const newRequest: ServiceRequest = {
                id: data.id,
                farmerId: data.farmer_id || '',
                farmerName: data.farmer_name,
                cpf: data.cpf,
                address: data.address,
                reference: data.reference,
                serviceType: data.service_type,
                status: data.status as any,
                requestDate: data.request_date,
                sentDate: data.sent_date,
                completionDate: data.completion_date,
                observations: data.observations || '',
                machineOperator: data.machine_operator || undefined,
                machineOwnership: data.machine_ownership as any || undefined,
            };

            setRequests(prev => [newRequest, ...prev]);
            return newRequest;
        } catch (err) {
            console.error('Error adding service request:', err);
            setError(err instanceof Error ? err.message : 'Erro ao adicionar solicitação');
            throw err;
        }
    };

    // Update service request
    const updateRequest = async (id: string, updates: Partial<Omit<ServiceRequest, 'id'>>) => {
        try {
            setError(null);

            const dbUpdates: any = {};
            if (updates.farmerId !== undefined) dbUpdates.farmer_id = updates.farmerId || null;
            if (updates.farmerName !== undefined) dbUpdates.farmer_name = updates.farmerName;
            if (updates.cpf !== undefined) dbUpdates.cpf = updates.cpf;
            if (updates.address !== undefined) dbUpdates.address = updates.address;
            if (updates.reference !== undefined) dbUpdates.reference = updates.reference;
            if (updates.serviceType !== undefined) dbUpdates.service_type = updates.serviceType;
            if (updates.status !== undefined) dbUpdates.status = updates.status;
            if (updates.requestDate !== undefined) dbUpdates.request_date = updates.requestDate;
            if (updates.sentDate !== undefined) dbUpdates.sent_date = updates.sentDate;
            if (updates.completionDate !== undefined) dbUpdates.completion_date = updates.completionDate;
            if (updates.observations !== undefined) dbUpdates.observations = updates.observations;
            if (updates.machineOperator !== undefined) dbUpdates.machine_operator = updates.machineOperator || null;
            if (updates.machineOwnership !== undefined) dbUpdates.machine_ownership = updates.machineOwnership || null;

            const { data, error: updateError } = await supabase
                .from('service_requests')
                .update(dbUpdates)
                .eq('id', id)
                .select()
                .single();

            if (updateError) throw updateError;

            // Update local state
            setRequests(prev => prev.map(r =>
                r.id === id ? {
                    id: data.id,
                    farmerId: data.farmer_id || '',
                    farmerName: data.farmer_name,
                    cpf: data.cpf,
                    address: data.address,
                    reference: data.reference,
                    serviceType: data.service_type,
                    status: data.status as any,
                    requestDate: data.request_date,
                    sentDate: data.sent_date,
                    completionDate: data.completion_date,
                    observations: data.observations || '',
                    machineOperator: data.machine_operator || undefined,
                    machineOwnership: data.machine_ownership as any || undefined,
                } : r
            ));
        } catch (err) {
            console.error('Error updating service request:', err);
            setError(err instanceof Error ? err.message : 'Erro ao atualizar solicitação');
            throw err;
        }
    };

    // Delete service request
    const deleteRequest = async (id: string) => {
        try {
            setError(null);

            const { error: deleteError } = await supabase
                .from('service_requests')
                .delete()
                .eq('id', id);

            if (deleteError) throw deleteError;

            // Update local state
            setRequests(prev => prev.filter(r => r.id !== id));
        } catch (err) {
            console.error('Error deleting service request:', err);
            setError(err instanceof Error ? err.message : 'Erro ao deletar solicitação');
            throw err;
        }
    };

    // Load requests on mount
    useEffect(() => {
        fetchRequests();
    }, []);

    return {
        requests,
        loading,
        error,
        addRequest,
        updateRequest,
        deleteRequest,
        refreshRequests: fetchRequests,
    };
}
