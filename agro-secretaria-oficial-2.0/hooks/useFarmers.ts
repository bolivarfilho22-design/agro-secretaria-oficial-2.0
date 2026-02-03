import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { Farmer } from '../types';

export function useFarmers() {
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch farmers from Supabase
    const fetchFarmers = async () => {
        try {
            setLoading(true);
            setError(null);

            const { data, error: fetchError } = await supabase
                .from('farmers')
                .select('*')
                .order('created_at', { ascending: false });

            if (fetchError) throw fetchError;

            // Transform database format to app format
            const transformedFarmers: Farmer[] = (data || []).map(farmer => ({
                id: farmer.id,
                name: farmer.name,
                cpf: farmer.cpf,
                phone: farmer.phone,
                address: farmer.address,
                reference: farmer.reference,
                registrationDate: farmer.registration_date,
            }));

            setFarmers(transformedFarmers);
        } catch (err) {
            console.error('Error fetching farmers:', err);
            setError(err instanceof Error ? err.message : 'Erro ao carregar agricultores');
        } finally {
            setLoading(false);
        }
    };

    // Add new farmer
    const addFarmer = async (farmer: Omit<Farmer, 'id'>) => {
        try {
            setError(null);

            const { data, error: insertError } = await supabase
                .from('farmers')
                .insert([{
                    name: farmer.name,
                    cpf: farmer.cpf,
                    phone: farmer.phone,
                    address: farmer.address,
                    reference: farmer.reference,
                    registration_date: farmer.registrationDate,
                }])
                .select()
                .single();

            if (insertError) throw insertError;

            // Add to local state
            const newFarmer: Farmer = {
                id: data.id,
                name: data.name,
                cpf: data.cpf,
                phone: data.phone,
                address: data.address,
                reference: data.reference,
                registrationDate: data.registration_date,
            };

            setFarmers(prev => [newFarmer, ...prev]);
            return newFarmer;
        } catch (err) {
            console.error('Error adding farmer:', err);
            setError(err instanceof Error ? err.message : 'Erro ao adicionar agricultor');
            throw err;
        }
    };

    // Update farmer
    const updateFarmer = async (id: string, updates: Partial<Omit<Farmer, 'id'>>) => {
        try {
            setError(null);

            const dbUpdates: any = {};
            if (updates.name !== undefined) dbUpdates.name = updates.name;
            if (updates.cpf !== undefined) dbUpdates.cpf = updates.cpf;
            if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
            if (updates.address !== undefined) dbUpdates.address = updates.address;
            if (updates.reference !== undefined) dbUpdates.reference = updates.reference;
            if (updates.registrationDate !== undefined) dbUpdates.registration_date = updates.registrationDate;

            const { data, error: updateError } = await supabase
                .from('farmers')
                .update(dbUpdates)
                .eq('id', id)
                .select()
                .single();

            if (updateError) throw updateError;

            // Update local state
            setFarmers(prev => prev.map(f =>
                f.id === id ? {
                    id: data.id,
                    name: data.name,
                    cpf: data.cpf,
                    phone: data.phone,
                    address: data.address,
                    reference: data.reference,
                    registrationDate: data.registration_date,
                } : f
            ));
        } catch (err) {
            console.error('Error updating farmer:', err);
            setError(err instanceof Error ? err.message : 'Erro ao atualizar agricultor');
            throw err;
        }
    };

    // Delete farmer
    const deleteFarmer = async (id: string) => {
        try {
            setError(null);

            const { error: deleteError } = await supabase
                .from('farmers')
                .delete()
                .eq('id', id);

            if (deleteError) throw deleteError;

            // Update local state
            setFarmers(prev => prev.filter(f => f.id !== id));
        } catch (err) {
            console.error('Error deleting farmer:', err);
            setError(err instanceof Error ? err.message : 'Erro ao deletar agricultor');
            throw err;
        }
    };

    // Load farmers on mount
    useEffect(() => {
        fetchFarmers();
    }, []);

    return {
        farmers,
        loading,
        error,
        addFarmer,
        updateFarmer,
        deleteFarmer,
        refreshFarmers: fetchFarmers,
    };
}
