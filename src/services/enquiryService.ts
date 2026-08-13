import { supabase } from '../lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';

export interface Enquiry {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    destination: string;
    travelDate: string;
    adults: number;
    children: number;
    cabinPreference: string;
    message: string;
    status: string;
    createdAt: string;
}

export interface EnquiryInput {
    fullName: string;
    email: string;
    phone: string;
    destination: string;
    travelDate: string;
    adults: number;
    children: number;
    cabinPreference?: string;
    message?: string;
}

export const enquiryService = {
    async create(input: EnquiryInput): Promise<{ data: Enquiry | null; error: string | null }> {
        try {
            const { data, error } = await supabase
                .from('enquiries')
                .insert([{
                    full_name: input.fullName,
                    email: input.email,
                    phone: input.phone,
                    destination: input.destination,
                    travel_date: input.travelDate,
                    adults: input.adults,
                    children: input.children,
                    cabin_preference: input.cabinPreference || null,
                    message: input.message || null
                }])
                .select()
                .single();

            if (error) {
                return { data: null, error: error.message };
            }
            return { data: transformRow(data), error: null };
        } catch (err: any) {
            return { data: null, error: err.message || 'Failed to submit enquiry' };
        }
    },

    async getAll(client?: SupabaseClient): Promise<{ data: Enquiry[] | null; error: string | null }> {
        try {
            const supabaseClient = client || supabase;
            const { data, error } = await supabaseClient
                .from('enquiries')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                return { data: null, error: error.message };
            }
            return { data: (data || []).map(transformRow), error: null };
        } catch (err: any) {
            return { data: null, error: err.message || 'Failed to fetch enquiries' };
        }
    },

    async updateStatus(id: string, status: string, client?: SupabaseClient): Promise<{ error: string | null }> {
        try {
            const supabaseClient = client || supabase;
            const { error } = await supabaseClient
                .from('enquiries')
                .update({ status })
                .eq('id', id);

            return { error: error ? error.message : null };
        } catch (err: any) {
            return { error: err.message || 'Failed to update status' };
        }
    },

    async delete(id: string, client?: SupabaseClient): Promise<{ error: string | null }> {
        try {
            const supabaseClient = client || supabase;
            const { error } = await supabaseClient
                .from('enquiries')
                .delete()
                .eq('id', id);

            return { error: error ? error.message : null };
        } catch (err: any) {
            return { error: err.message || 'Failed to delete enquiry' };
        }
    }
};

function transformRow(row: any): Enquiry {
    return {
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        phone: row.phone,
        destination: row.destination,
        travelDate: row.travel_date,
        adults: row.adults,
        children: row.children,
        cabinPreference: row.cabin_preference || '',
        message: row.message || '',
        status: row.status,
        createdAt: row.created_at
    };
}
