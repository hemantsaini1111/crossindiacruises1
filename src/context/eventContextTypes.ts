import { createContext } from 'react';
import type { Event } from '../types/event';

export interface EventContextType {
    events: Event[];
    loading: boolean;
    error: string | null;
    refreshEvents: () => Promise<void>;
    addEvent: (event: Event) => void;
    updateEvent: (id: number, event: Event) => void;
    removeEvent: (id: number) => void;
}

export const EventContext = createContext<EventContextType | undefined>(undefined);
