import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import logo from '../assets/logo.png';
import './SailPassLoader.css';

interface SailPassLoaderProps {
    onComplete?: () => void;
    memberName?: string;
}

const SailPassLoader: React.FC<SailPassLoaderProps> = ({ onComplete, memberName }) => {
    const [progress, setProgress] = useState(0);
    const [greeting, setGreeting] = useState('');

    useEffect(() => {
        // Calculate greeting based on time
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) setGreeting('Good Morning');
        else if (hour >= 12 && hour < 17) setGreeting('Good Afternoon');
        else if (hour >= 17 && hour < 21) setGreeting('Good Evening');
        else setGreeting('Good Evening'); // or Good Night

        // Simulate progress from 0 to 100
        const duration = 2500; // 2.5 seconds for total loading
        const interval = 20; // update every 20ms
        const increment = 100 / (duration / interval);

        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(timer);
                    if (onComplete) {
                        setTimeout(onComplete, 500); // Give it a moment at 100%
                    }
                    return 100;
                }
                return Math.min(prev + increment, 100);
            });
        }, interval);

        return () => clearInterval(timer);
    }, [onComplete]);

    // Calculate progress stroke
    const radius = 100;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div className="sailpass-loader-overlay">
            <motion.div
                className="loader-header-branding"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: "easeOut" }}
            >
                <div className="top-brand">CrossIndia Cruises</div>
                <div className="sub-brand">SailPass Dashboard</div>
            </motion.div>

            <motion.div
                className="loader-container"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.5 }}
            >
                <div className="progress-circle-wrapper">
                    <svg className="progress-svg" viewBox="0 0 240 240">
                        {/* Background track */}
                        <circle
                            className="progress-track"
                            cx="120"
                            cy="120"
                            r={radius}
                            fill="transparent"
                            stroke="#e2e8f0"
                            strokeWidth="4"
                        />
                        {/* Dynamic progress stroke */}
                        <motion.circle
                            className="progress-bar-circle"
                            cx="120"
                            cy="120"
                            r={radius}
                            fill="transparent"
                            stroke="#c5a059"
                            strokeWidth="6"
                            strokeDasharray={circumference}
                            animate={{ strokeDashoffset }}
                            transition={{ ease: "linear" }}
                            strokeLinecap="round"
                        />
                    </svg>

                    <div className="logo-center">
                        <img src={logo} alt="CrossIndia Cruises Logo" className="loader-logo" />
                    </div>
                </div>

                <div className="loader-info">
                    <motion.div
                        className="greeting-text"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        {greeting}{memberName ? `, ${memberName.split(' ')[0].toUpperCase()}` : ''}
                    </motion.div>
                    <motion.div
                        className="percent-text"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        {Math.round(progress)}%
                    </motion.div>
                    <motion.div
                        className="loading-label"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        Preparing Your Sovereign Experience
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default SailPassLoader;
