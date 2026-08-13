import React, { useState } from 'react';
import { Calculator, TrendingDown, ArrowRight } from 'lucide-react';
import { sailPassTiers } from '../data/sailpassTiers';
import { useItinerariesList } from '../hooks/useItineraries';
import type { SailPassTier } from '../types/sailpass';
import './SailPassCalculator.css';

interface SailPassCalculatorProps {
    defaultTier?: SailPassTier;
    onTierChange?: (tier: SailPassTier) => void;
}

const parsePrice = (s: string | null | undefined): number => {
    if (!s || typeof s !== 'string') return 0;
    const num = parseInt(s.replace(/[^0-9]/g, ''), 10);
    return isNaN(num) ? 0 : num;
};

const SailPassCalculator: React.FC<SailPassCalculatorProps> = ({
    defaultTier = 'privilege',
    onTierChange,
}) => {
    const { items: itinerariesFromApi } = useItinerariesList();
    const availableTrips = itinerariesFromApi
        .map((it) => ({ id: it.slug, name: it.name, price: parsePrice(it.price) || 15000 }))
        .filter((trip) => trip.price > 0);
    const defaultTripId = availableTrips[0]?.id ?? '';

    const [selectedTier, setSelectedTier] = useState<SailPassTier>(defaultTier);
    const [selectedTrip, setSelectedTrip] = useState<string>('');
    const [familySize, setFamilySize] = useState<number>(4);
    const [isCalculated, setIsCalculated] = useState<boolean>(true);

    const effectiveTripId = selectedTrip || defaultTripId;
    const tier = sailPassTiers[selectedTier];
    const selectedTripData = availableTrips.find(t => t.id === effectiveTripId);

    const calculateSavings = () => {
        if (!selectedTripData || familySize <= 0 || selectedTripData.price <= 0) {
            return {
                originalPrice: 0,
                discountedPrice: 0,
                savings: 0,
                membershipCost: tier.price,
                netSavings: -tier.price,
            };
        }

        const originalPrice = selectedTripData.price * familySize;
        const discountPercentage = tier.cruiseDiscount;
        const discountAmount = (originalPrice * discountPercentage) / 100;
        const discountedPrice = originalPrice - discountAmount;
        const savings = discountAmount;
        const netSavings = savings - tier.price;

        return {
            originalPrice,
            discountedPrice,
            savings,
            membershipCost: tier.price,
            netSavings,
        };
    };

    const results = calculateSavings();

    const handleCalculate = () => {
        if (effectiveTripId) {
            setIsCalculated(true);
        } else {
            alert('Please select a trip first');
        }
    };

    const handleTierChange = (tier: SailPassTier) => {
        setSelectedTier(tier);
        onTierChange?.(tier);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className="sailpass-calculator">
            <div className="sailpass-calculator-header">
                <Calculator className="sailpass-calculator-icon" size={24} />
                <h3 className="sailpass-calculator-title">Savings Calculator</h3>
            </div>

            <div className="sailpass-calculator-inputs">
                <div className="sailpass-calculator-input-group">
                    <label htmlFor="trip-select">Select Trip</label>
                    <select
                        id="trip-select"
                        value={effectiveTripId}
                        onChange={(e) => { setSelectedTrip(e.target.value); setIsCalculated(false); }}
                        className="sailpass-calculator-select"
                    >
                        <option value="">Choose a trip...</option>
                        {availableTrips.map((trip) => (
                            <option key={trip.id} value={trip.id}>
                                {trip.name} - {formatCurrency(trip.price)}/person
                            </option>
                        ))}
                    </select>
                </div>

                <div className="sailpass-calculator-input-group">
                    <label htmlFor="family-size">Family Size</label>
                    <input
                        id="family-size"
                        type="number"
                        min="1"
                        max="10"
                        value={familySize}
                        onChange={(e) => { setFamilySize(parseInt(e.target.value) || 1); setIsCalculated(false); }}
                        className="sailpass-calculator-input"
                    />
                </div>

                <div className="sailpass-calculator-input-group">
                    <label htmlFor="tier-select">Tier</label>
                    <select
                        id="tier-select"
                        value={selectedTier}
                        onChange={(e) => { handleTierChange(e.target.value as SailPassTier); setIsCalculated(false); }}
                        className="sailpass-calculator-select"
                    >
                        <option value="signature">Signature</option>
                        <option value="privilege">Privilege (Most Popular)</option>
                        <option value="elite">Elite</option>
                    </select>
                </div>
            </div>

            {!isCalculated && effectiveTripId && familySize > 0 && (
                <div className="sailpass-calculator-footer">
                    <button
                        className="sailpass-calculator-calculate-btn"
                        onClick={handleCalculate}
                    >
                        Calculate My Savings
                        <ArrowRight size={18} />
                    </button>
                </div>
            )}

            {isCalculated && effectiveTripId && familySize > 0 && (
                <>
                    <div className="sailpass-calculator-results show">
                        <div className="sailpass-calculator-result-row">
                            <span>Trip Cost ({familySize} persons)</span>
                            <span className="sailpass-calculator-original">
                                {formatCurrency(results.originalPrice)}
                            </span>
                        </div>
                        <div className="sailpass-calculator-result-row">
                            <span>SailPass Price ({tier.cruiseDiscount}% off)</span>
                            <span className="sailpass-calculator-discounted">
                                {formatCurrency(results.discountedPrice)}
                            </span>
                        </div>
                        <div className="sailpass-calculator-result-row sailpass-calculator-savings">
                            <span>
                                <TrendingDown size={18} />
                                You Save
                            </span>
                            <span className="sailpass-calculator-savings-amount">
                                {formatCurrency(results.savings)}
                            </span>
                        </div>
                    </div>

                    {results.savings > 0 && (
                        <div className="sailpass-calculator-message">
                            <p>
                                Membership pays for itself on your very first family trip.
                                {results.netSavings >= 0 && (
                                    <span className="sailpass-calculator-net-positive">
                                        {' '}You'll save an additional {formatCurrency(results.netSavings)} after membership cost!
                                    </span>
                                )}
                            </p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default SailPassCalculator;
