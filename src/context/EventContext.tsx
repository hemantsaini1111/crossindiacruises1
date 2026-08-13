

import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { eventService } from '../services/eventService';
import type { Event } from '../types/event';
import { EventContext } from './eventContextTypes';

export const EventProvider = ({ children }: { children: ReactNode }) => {
    const [eventsList, setEventsList] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchEvents = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error: fetchError } = await eventService.getAll();
            if (fetchError) {
                setError(fetchError);
                setEventsList([]);
            } else {
                setEventsList(data || []);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch events');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const refreshEvents = async () => {
        await fetchEvents();
    };

    const addEvent = (event: Event) => {
        setEventsList((prev) => [event, ...prev]);
    };

    const updateEvent = (id: number, updatedEvent: Event) => {
        setEventsList((prev) =>
            prev.map((event) => (event.id === id ? updatedEvent : event))
        );
    };

    const removeEvent = (id: number) => {
        setEventsList((prev) => prev.filter((event) => event.id !== id));
    };

    return (
        <EventContext.Provider
            value={{
                events: eventsList,
                loading,
                error,
                refreshEvents,
                addEvent,
                updateEvent,
                removeEvent,
            }}
        >
            {children}
        </EventContext.Provider>
    );
};
