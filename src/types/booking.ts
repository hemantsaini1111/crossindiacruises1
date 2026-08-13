/**
 * Booking Type Definitions
 * 
 * These interfaces match the Supabase database schema for the 'bookings' table.
 */

export interface Passenger {
    id: string; // Internal ID for frontend state, might be preserved
    name: string;
    age: string;
    gender: string;
    type: 'Adult' | 'Child' | 'Infant';
    nationality: string;
    idNumber: string;
    mealPreference: string;
    medicalConditions?: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
/** online: paid gateway. cash: legacy pay at dock. pay_at_dock: limited itinerary enquiry flow. */
export type PaymentMethod = 'online' | 'cash' | 'pay_at_dock';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
/** direct: standard booking. enquiry: limited availability request (admin follow-up). */
export type BookingKind = 'direct' | 'enquiry';

/**
 * Database row structure (as returned from Supabase)
 * Matches the schema: public.bookings table
 */
export interface BookingRow {
    id: string; // UUID
    itinerary_id: string; // Refers to the itinerary slug or ID
    itinerary_name: string;
    product_code: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    journey_date: string; // ISO Date string (YYYY-MM-DD)
    passengers: Passenger[]; // JSONB
    total_passengers: number;
    primary_contact_details: any; // JSONB storage for address, dob, id_details etc.
    special_requests: string | null;
    medical_info: string | null;
    dietary_preference: string | null;
    payment_method: PaymentMethod;
    payment_status: PaymentStatus;
    booking_status: BookingStatus;
    booking_kind?: BookingKind;
    total_amount: number;
    currency: string;
    transaction_id: string | null;
    user_id: string | null; // UUID if logged in
    booking_reference?: string | null; // Added for future use
    pnr?: string | null; // Generated PNR code
    first_booking_discount_amount?: number | null; // 10% discount for first-time users
    created_at: string;
    updated_at: string;
}

/**
 * Frontend Booking interface
 */
export interface Booking {
    id: string;
    bookingReference: string; // New field
    productCode: string;
    itineraryId: string;
    itineraryName: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    journeyDate: string;
    passengers: Passenger[];
    totalPassengers: number;
    primaryContactDetails: any;
    specialRequests: string;
    medicalInfo: string;
    dietaryPreference: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    bookingStatus: BookingStatus;
    bookingKind?: BookingKind;
    totalAmount: number;
    currency: string;
    transactionId: string;
    userId: string;
    pnr?: string | null;
    firstBookingDiscountAmount?: number | null;
    createdAt: string;
    updatedAt: string;
}

/**
 * Input type for creating a new booking
 */
export interface BookingInput {
    itineraryId: string; // Using slug as ID for now based on current logic
    itineraryName: string;
    productCode?: string; // Optional: Backend will fetch from itinerary if not provided
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    journeyDate: string;
    passengers: Passenger[];
    primaryContactDetails: {
        gender: string;
        dob: string;
        nationality: string;
        address: string;
        idType: string;
        idNumber: string;
    };
    specialRequests?: string;
    medicalInfo?: string;
    dietaryPreference?: string;
    paymentMethod: PaymentMethod;
    paymentStatus?: PaymentStatus;
    bookingStatus?: BookingStatus;
    bookingKind?: BookingKind;
    transactionId?: string;
    totalAmount: number;
    currency?: string;
    sailpassMemberId?: string; // UUID of the membership
    sailpassDiscountAmount?: number; // Discount amount applied
    firstBookingDiscountAmount?: number; // 10% discount for first-time users
}
