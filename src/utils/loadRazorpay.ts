/**
 * Razorpay SDK Loader Utility
 * Ensures Razorpay checkout script is loaded before payment initialization
 */

export const loadRazorpay = (): Promise<boolean> => {
    return new Promise((resolve) => {
        // Check if Razorpay is already loaded
        if ((window as any).Razorpay) {
            console.log('✅ Razorpay SDK already loaded');
            resolve(true);
            return;
        }

        // Create and inject script tag
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;

        script.onload = () => {
            console.log('✅ Razorpay SDK loaded successfully');
            resolve(true);
        };

        script.onerror = () => {
            console.error('❌ Failed to load Razorpay SDK');
            resolve(false);
        };

        document.body.appendChild(script);
    });
};

/**
 * Check if Razorpay SDK is ready
 */
export const isRazorpayReady = (): boolean => {
    return typeof (window as any).Razorpay !== 'undefined';
};
