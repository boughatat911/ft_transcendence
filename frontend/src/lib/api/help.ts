import { apiGet, apiPost } from './client';

export type SupportTicket = {
    id: number;
    user_id: number;
    subject: string;
    message: string;
    priority: 'normal' | 'high';
    status: 'open' | 'approved';
    created_at: string;
};

export type CreateTicketInput = {
    subject: string;
    message: string;
    priority: 'normal' | 'high';
};

export async function getTickets(): Promise<SupportTicket[]> {
    return apiGet<SupportTicket[]>('/help/tickets');
}

export async function createTicket(input: CreateTicketInput): Promise<SupportTicket> {
    return apiPost<SupportTicket>('/help/tickets', input);
}
