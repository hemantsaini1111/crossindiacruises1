

import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { destinationService } from '../services/destinationService';
import type { Destination } from '../types/destination';

interface DestinationContextType {
    destinations: Destination[];
    loading: boolean;
    error: string | null;
    refreshDestinations: () => Promise<void>;
    addDestination: (destination: Destination) => void;
    updateDestination: (id: number, destination: Destination) => void;
    removeDestination: (id: number) => void;
    getDestinationById: (id: number) => Destination | undefined;
}

const DestinationContext = createContext<DestinationContextType | undefined>(undefined);

export const DestinationProvider = ({ children }: { children: ReactNode }) => {
    const [destinationsList, setDestinationsList] = useState<Destination[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDestinations = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data, error: fetchError } = await destinationService.getAll();
            if (fetchError) {
                setError(fetchError);
                setDestinationsList([]);
            } else {
                setDestinationsList(data || []);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch destinations');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDestinations();
    }, []);

    const refreshDestinations = async () => {
        await fetchDestinations();
    };

    const addDestination = (destination: Destination) => {
        setDestinationsList((prev) => [destination, ...prev]);
    };

    const updateDestination = (id: number, updatedDestination: Destination) => {
        setDestinationsList((prev) =>
            prev.map((destination) => (destination.id === id ? updatedDestination : destination))
        );
    };

    const removeDestination = (id: number) => {
        setDestinationsList((prev) => prev.filter((destination) => destination.id !== id));
    };

    const getDestinationById = (id: number): Destination | undefined => {
        return destinationsList.find((destination) => destination.id === id);
    };

    return (
        <DestinationContext.Provider
            value={{
                destinations: destinationsList,
                loading,
                error,
                refreshDestinations,
                addDestination,
                updateDestination,
                removeDestination,
                getDestinationById,
            }}
        >
            {children}
        </DestinationContext.Provider>
    );
};

export const useDestinationContext = () => {
    const context = useContext(DestinationContext);
    if (context === undefined) {
        throw new Error('useDestinationContext must be used within a DestinationProvider');
    }
    return context;
};
