import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import './SailPassFloatingButton.css';

const SailPassFloatingButton: React.FC = () => {
    const [isVisible, setIsVisible] = useState(true);
    const location = useLocation();

    // Don't show on SailPass pages or admin pages
    if (location.pathname.startsWith('/sailpass') || 
        location.pathname.startsWith('/admin') ||
        location.pathname.startsWith('/dashboard/sailpass')) {
        return null;
    }

    if (!isVisible) return null;

    return (
        <div className="sailpass-floating-button-container">
            <Link to="/sailpass" className="sailpass-floating-button">
                <Sparkles size={20} />
                <span className="sailpass-floating-button-text">SailPass</span>
                <span className="sailpass-floating-button-badge">Save up to 15%</span>
            </Link>
            <button
                className="sailpass-floating-button-close"
                onClick={() => setIsVisible(false)}
                aria-label="Close"
            >
                <X size={14} />
            </button>
        </div>
    );
};

export default SailPassFloatingButton;
