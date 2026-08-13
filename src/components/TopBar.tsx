import React from 'react';
import './TopBar.css';
import { useAuth } from '../context/AuthContext';

const TopBar: React.FC = () => {
  const { user } = useAuth();

  // If not logged in → don't show username
  if (!user) {
    return (
      <div className="top-bar">
        <div className="top-bar-container">
          <div className="top-bar-left">
            <span className="top-bar-item">
              Welcome to Crossindia Cruises!
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Get name from user object with priority: full_name -> display_name -> name -> email
  let name =
    user.user_metadata?.full_name ||
    user.user_metadata?.display_name ||
    user.user_metadata?.name ||
    '';

  if (!name || name === 'No Name') {
    const email = user.email || '';
    if (email) {
      const emailPart = email.split('@')[0];
      name = emailPart
        .replace(/[._]/g, ' ')
        .split(' ')
        .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    } else {
      name = 'Explorer';
    }
  }

  const formattedName = name;

  return (
    <div className="top-bar">
      <div className="top-bar-container">
        <div className="top-bar-left">
          <span className="top-bar-item">
            Welcome to Crossindia Cruises!
          </span>
        </div>

        <div className="top-bar-center">
          Welcome {formattedName}
        </div>
      </div>
    </div>
  );
};

export default TopBar;