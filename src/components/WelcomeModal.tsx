import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import './WelcomeModal.css';
import logo from '../assets/logo.png';

const STORAGE_KEY = 'cic_welcome_shown';

const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
        return "Good Morning";
    }
    if (hour >= 12 && hour < 17) {
        return "Good Afternoon";
    }
    // 17:00–04:59 → Good Evening
    return "Good Evening";
};

export default function WelcomeModal() {
    const [visible, setVisible] = useState(false);
    const [userName, setUserName] = useState('');

    const close = () => {
        setVisible(false);
    };

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session?.user) {
                // Only show once per login session (not on page refresh)
                const alreadyShown = sessionStorage.getItem(STORAGE_KEY);
                if (alreadyShown) return;

                // Fetch the user's profile name
                let displayName = '';
                try {
                    const { data } = await supabase
                        .from('profiles')
                        .select('full_name')
                        .eq('id', session.user.id)
                        .maybeSingle();

                    displayName = data?.full_name || '';
                } catch (err) {
                    console.error('Error fetching name for modal:', err);
                }

                if (!displayName || displayName === 'No Name') {
                    const meta = session.user.user_metadata || {};
                    displayName = meta.full_name || meta.display_name || meta.name || '';
                }

                // Final fallback to email
                if (!displayName || displayName === 'No Name') {
                    const email = session.user.email || '';
                    if (email) {
                        displayName = email.split('@')[0]
                            .replace(/[._]/g, ' ')
                            .split(' ')
                            .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
                            .join(' ');
                    } else {
                        displayName = 'Explorer';
                    }
                } else {
                    // Just capitalize the existing name properly
                    displayName = displayName
                        .split(' ')
                        .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
                        .join(' ');
                }

                sessionStorage.setItem(STORAGE_KEY, '1');
                setUserName(displayName);
                setVisible(true);
            }

            if (event === 'SIGNED_OUT') {
                sessionStorage.removeItem(STORAGE_KEY);
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    return (
        <AnimatePresence>
            {visible && (
                <>
                    {/* Stage 1: The Pearl Gates (Bright Reveal) */}
                    <div className="wm-pearl-wrapper">
                        <motion.div
                            className="wm-pearl-gate"
                            initial={{ x: 0 }}
                            animate={{ x: '-101%' }}
                            transition={{ delay: 0.5, duration: 1.2, ease: [0.19, 1, 0.22, 1] }}
                        />
                        <motion.div
                            className="wm-pearl-gate"
                            initial={{ x: 0 }}
                            animate={{ x: '101%' }}
                            transition={{ delay: 0.5, duration: 1.2, ease: [0.19, 1, 0.22, 1] }}
                        />
                    </div>

                    <motion.div
                        className="wm-backdrop"
                        exit={{ opacity: 0, scale: 1.05 }}
                        transition={{ duration: 0.8 }}
                    >
                        {/* Sun-Drenched Background */}
                        <div className="wm-ocean-bright">
                            <div className="wm-god-rays" />
                        </div>

                        {/* Boutique Crystal Plinth */}
                        <motion.div
                            className="wm-crystal-plinth"
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ delay: 0.8, duration: 1.5, ease: [0.19, 1, 0.22, 1] }}
                        >
                            <img src={logo} alt="Logo" className="wm-logo-resort" />

                            <motion.div
                                className="wm-greeting-line"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 1.2 }}
                            >
                                {getGreeting()}
                            </motion.div>

                            <motion.h1
                                className="wm-hero-identity"
                                data-text={userName}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 1.4 }}
                            >
                                {userName}
                            </motion.h1>

                            <motion.p
                                className="wm-resort-sentence"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.6 }}
                            >
                                Experience the soul of India's sacred waterways from the sanctuary of luxury.
                            </motion.p>

                            <motion.button
                                className="wm-btn-resort"
                                onClick={close}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Start Sailing
                            </motion.button>
                        </motion.div>

                        {/* Nautical Branding */}
                        <div className="wm-nautical-tag">
                            CROSSINDIA CRUISES
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
