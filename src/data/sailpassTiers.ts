import type { SailPassTier, TierConfig } from '../types/sailpass';

/**
 * SailPass Tier Configurations
 * Defines pricing, benefits, and features for each tier
 */
export const sailPassTiers: Record<SailPassTier, TierConfig> = {
    signature: {
        name: 'signature',
        displayName: 'Signature',
        price: 0,
        cruiseDiscount: 15,
        cruiseDiscountCount: 2,
        yachtDiscount1: null,
        yachtDiscount2: null,
        yachtCharterCount: 0,
        celebrationCake: false,
        cabinUpgrade: false,
        earlyAccessHours: 0,
        pencilBookingHours: 0,
        pencilBookingCount: 0,
        relationshipManager: false,
        coverage: 'Family of 4',
        promoLines: [
            'Get complimentary entry to base boat tours*',
            'Benefits up to ₹10,000',
            'Choose from over 10 boat tours and attractions.',
        ],
    },
    privilege: {
        name: 'privilege',
        displayName: 'Privilege',
        price: 9999,
        cruiseDiscount: 15,
        cruiseDiscountCount: 2,
        yachtDiscount1: 15,
        yachtDiscount2: 15,
        yachtCharterCount: 2,
        celebrationCake: true,
        cabinUpgrade: true,
        earlyAccessHours: 72,
        pencilBookingHours: 48,
        pencilBookingCount: 1,
        relationshipManager: false,
        coverage: 'Family of 4',
        isPopular: true,
        promoLines: [
            'Choose from over 50 boat tours and attractions across India',
            'Benefits up to ₹50,000',
            'Dedicated Customer Support',
            'Lists of boat tours and attractions',
        ],
    },
    elite: {
        name: 'elite',
        displayName: 'Elite',
        price: 24999,
        cruiseDiscount: 15,
        cruiseDiscountCount: 2,
        yachtDiscount1: 15,
        yachtDiscount2: 15,
        yachtCharterCount: 2,
        celebrationCake: true,
        cabinUpgrade: true,
        earlyAccessHours: 120, // 5 days
        pencilBookingHours: 72,
        pencilBookingCount: 2,
        relationshipManager: true,
        coverage: 'Family of 4',
        promoLines: [
            'Applicable for international cruises and tours',
            'Benefits up to ₹1,00,000',
            'Dedicated Relationship Manager'
        ],
    },
};

/**
 * Get tier configuration by name
 */
export const getTierConfig = (tier: SailPassTier): TierConfig => {
    return sailPassTiers[tier];
};

/**
 * Calculate discount for a booking
 */
export const calculateDiscount = (
    tier: SailPassTier,
    bookingType: 'cruise' | 'yacht',
    amount: number,
    yachtCharterNumber: number = 1
): number => {
    const config = sailPassTiers[tier];

    if (bookingType === 'cruise') {
        return (amount * config.cruiseDiscount) / 100;
    } else if (bookingType === 'yacht') {
        if (yachtCharterNumber === 1 && config.yachtDiscount1) {
            return (amount * config.yachtDiscount1) / 100;
        } else if (yachtCharterNumber === 2 && config.yachtDiscount2) {
            return (amount * config.yachtDiscount2) / 100;
        }
    }

    return 0;
};
