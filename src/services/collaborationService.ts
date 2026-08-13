/**
 * Collaboration Service
 * Handles saving collaboration form submissions to Supabase
 */

import { supabase } from '../lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';

// Get environment variables for direct API calls
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables for collaboration service');
}

export interface CollaborationSubmission {
    id?: number;
    company_name: string;
    operator_type: string;
    operating_regions: string;
    contact_name: string;
    designation: string;
    email: string;
    phone: string;
    vessel_types: string;
    passenger_capacity: string;
    cruise_durations: string[];
    custom_duration?: string;
    collaboration_nature: string[];
    proposal?: string;
    agreement: boolean;
    gst_status?: string;
    created_at?: string;
}

export type CollaborationStatus = 'approved' | 'not_qualified' | 'on_hold';

export interface CollaborationSubmissionRow {
    id: number;
    company_name: string;
    operator_type: string;
    operating_regions: string;
    contact_name: string;
    designation: string;
    email: string;
    phone: string;
    vessel_types: string;
    passenger_capacity: string;
    cruise_durations: string[];
    custom_duration: string | null;
    collaboration_nature: string[];
    proposal: string | null;
    agreement: boolean;
    gst_status: string | null;
    status?: CollaborationStatus;
    created_at: string;
}

/**
 * Submit a collaboration form
 * Uses direct REST API call to ensure truly anonymous access (no auth headers)
 */
export async function submitCollaboration(
    submission: CollaborationSubmission,
    client?: SupabaseClient
): Promise<{ data: CollaborationSubmissionRow | null; error: string | null }> {
    try {
        // If a client is provided (for admin operations), use it
        if (client) {
            const cruiseDurations = submission.cruise_durations && submission.cruise_durations.length > 0 
                ? submission.cruise_durations 
                : [];
            const collaborationNature = submission.collaboration_nature && submission.collaboration_nature.length > 0
                ? submission.collaboration_nature
                : [];
            
            const { data, error } = await client
                .from('collaboration_submissions')
                .insert([{
                    company_name: submission.company_name.trim(),
                    operator_type: submission.operator_type,
                    operating_regions: submission.operating_regions.trim(),
                    contact_name: submission.contact_name.trim(),
                    designation: submission.designation.trim(),
                    email: submission.email.trim(),
                    phone: submission.phone.trim(),
                    vessel_types: submission.vessel_types.trim(),
                    passenger_capacity: submission.passenger_capacity.trim(),
                    cruise_durations: cruiseDurations,
                    custom_duration: submission.custom_duration?.trim() || null,
                    collaboration_nature: collaborationNature,
                    proposal: submission.proposal?.trim() || null,
                    agreement: submission.agreement,
                    gst_status: submission.gst_status?.trim() || null,
                }])
                .select()
                .single();

            if (error) {
                return { data: null, error: error.message };
            }
            return { data: data as CollaborationSubmissionRow, error: null };
        }

        // For anonymous submissions, use direct REST API call
        // This ensures NO authentication headers are sent
        const cruiseDurations = submission.cruise_durations && submission.cruise_durations.length > 0 
            ? submission.cruise_durations 
            : [];
        const collaborationNature = submission.collaboration_nature && submission.collaboration_nature.length > 0
            ? submission.collaboration_nature
            : [];

        const payload = {
            company_name: submission.company_name.trim(),
            operator_type: submission.operator_type,
            operating_regions: submission.operating_regions.trim(),
            contact_name: submission.contact_name.trim(),
            designation: submission.designation.trim(),
            email: submission.email.trim(),
            phone: submission.phone.trim(),
            vessel_types: submission.vessel_types.trim(),
            passenger_capacity: submission.passenger_capacity.trim(),
            cruise_durations: cruiseDurations,
            custom_duration: submission.custom_duration?.trim() || null,
            collaboration_nature: collaborationNature,
            proposal: submission.proposal?.trim() || null,
            agreement: submission.agreement,
            gst_status: submission.gst_status?.trim() || null,
        };

        // Direct REST API call with only anon key (no auth token)
        const response = await fetch(
            `${supabaseUrl}/rest/v1/collaboration_submissions`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': supabaseAnonKey,
                    'Authorization': `Bearer ${supabaseAnonKey}`, // Use anon key as bearer token
                    'Prefer': 'return=representation', // Return inserted row
                },
                body: JSON.stringify(payload),
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Error submitting collaboration:', {
                status: response.status,
                statusText: response.statusText,
                error: errorData,
            });

            let errorMessage = 'Failed to submit collaboration form.';
            if (response.status === 401 || response.status === 403) {
                errorMessage = 'Access denied. Please ensure the form is properly configured.';
            } else if (errorData.message) {
                errorMessage = errorData.message;
            } else if (errorData.error) {
                errorMessage = errorData.error;
            }

            return { data: null, error: errorMessage };
        }

        const data = await response.json();
        // API returns array, get first item
        const insertedRow = Array.isArray(data) ? data[0] : data;
        return { data: insertedRow as CollaborationSubmissionRow, error: null };

    } catch (error) {
        console.error('Unexpected error submitting collaboration:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to submit collaboration form. Please check your connection and try again.';
        return { data: null, error: errorMessage };
    }
}

/**
 * Get all collaboration submissions (admin only)
 */
export async function getAllCollaborations(
    client?: SupabaseClient
): Promise<{ data: CollaborationSubmissionRow[] | null; error: string | null }> {
    try {
        const sb = client || supabase;
        
        const { data, error } = await sb
            .from('collaboration_submissions')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching collaborations:', error);
            return { data: null, error: error.message };
        }

        return { data: (data || []) as CollaborationSubmissionRow[], error: null };
    } catch (error) {
        console.error('Unexpected error fetching collaborations:', error);
        return { data: null, error: 'Failed to fetch collaborations' };
    }
}

/**
 * Get a single collaboration submission by ID (admin only)
 */
export async function getCollaborationById(
    id: number,
    client?: SupabaseClient
): Promise<{ data: CollaborationSubmissionRow | null; error: string | null }> {
    try {
        const sb = client || supabase;
        
        const { data, error } = await sb
            .from('collaboration_submissions')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching collaboration:', error);
            return { data: null, error: error.message };
        }

        return { data: data as CollaborationSubmissionRow, error: null };
    } catch (error) {
        console.error('Unexpected error fetching collaboration:', error);
        return { data: null, error: 'Failed to fetch collaboration' };
    }
}

/**
 * Update collaboration submission status (admin only)
 */
export async function updateCollaborationStatus(
    id: number,
    status: CollaborationStatus,
    client?: SupabaseClient
): Promise<{ data: CollaborationSubmissionRow | null; error: string | null }> {
    try {
        const sb = client || supabase;
        
        const { data, error } = await sb
            .from('collaboration_submissions')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating collaboration status:', error);
            return { data: null, error: error.message };
        }

        return { data: data as CollaborationSubmissionRow, error: null };
    } catch (error) {
        console.error('Unexpected error updating collaboration status:', error);
        return { data: null, error: 'Failed to update collaboration status' };
    }
}

/**
 * Delete a collaboration submission (admin only)
 */
export async function deleteCollaboration(
    id: number,
    client?: SupabaseClient
): Promise<{ error: string | null }> {
    try {
        const sb = client || supabase;
        
        const { error } = await sb
            .from('collaboration_submissions')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting collaboration:', error);
            return { error: error.message };
        }

        return { error: null };
    } catch (error) {
        console.error('Unexpected error deleting collaboration:', error);
        return { error: 'Failed to delete collaboration' };
    }
}

export const collaborationService = {
    submit: submitCollaboration,
    getAll: getAllCollaborations,
    getById: getCollaborationById,
    updateStatus: updateCollaborationStatus,
    delete: deleteCollaboration,
};
