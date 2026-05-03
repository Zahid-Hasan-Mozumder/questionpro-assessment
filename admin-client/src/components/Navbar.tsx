import React from 'react';
import { Bell, Search, User, Menu } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { admin } = useAuth();

  return (
    <header className="navbar">
      <button className="menu-btn" onClick={onMenuClick}>
        <Menu size={24} />
      </button>
      <div className="search-box">
        <Search size={18} />
        <input type="text" placeholder="Search for groceries, orders..." />
      </div>

      <div className="navbar-actions">
        <button className="icon-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>
        
        <div className="user-profile">
          <div className="user-info">
            <span className="user-name">{admin?.email.split('@')[0]}</span>
            <span className="user-role">Administrator</span>
          </div>
          <div className="avatar">
            <User size={20} />
          </div>
        </div>
      </div>

      <style jsx>{`
        .navbar {
          height: 70px;
          background: white;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .menu-btn {
          display: none;
          background: transparent;
          border: none;
          color: var(--text-main);
          cursor: pointer;
          padding: 0.5rem;
          margin-right: 0.5rem;
        }

        @media (max-width: 1024px) {
          .navbar {
            padding: 0 1rem;
          }
          
          .menu-btn {
            display: block;
          }

          .search-box {
            display: none; /* Hide search on small screens to save space */
          }
        }

        .search-box {
          display: flex;
          align-items: center;
          background: #f1f5f9;
          padding: 0.625rem 1rem;
          border-radius: var(--radius-md);
          gap: 0.75rem;
          width: 350px;
          color: var(--text-muted);
          border: 1px solid transparent;
          transition: var(--transition);
        }

        .search-box:focus-within {
          background: white;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(2, 6, 23, 0.1);
        }

        .search-box input {
          background: transparent;
          border: none;
          outline: none;
          width: 100%;
          font-size: 0.875rem;
          color: var(--text-main);
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .icon-btn {
          position: relative;
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 0.5rem;
          border-radius: var(--radius-md);
          transition: var(--transition);
        }

        .icon-btn:hover {
          background: #f1f5f9;
          color: var(--primary);
        }

        .notification-dot {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 8px;
          height: 8px;
          background: var(--danger);
          border-radius: 50%;
          border: 2px solid white;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding-left: 1.5rem;
          border-left: 1px solid var(--border);
        }

        .user-info {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .user-name {
          font-weight: 600;
          font-size: 0.875rem;
          color: var(--text-main);
          text-transform: capitalize;
        }

        .user-role {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .avatar {
          width: 40px;
          height: 40px;
          background: #e2e8f0;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
        }
      `}</style>
    </header>
  );
};

export default Navbar;
