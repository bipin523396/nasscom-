import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Heart, Bell, User, LogOut } from 'lucide-react';
import authService from '../services/AuthService';

interface TopNavbarProps {
  toggleSideNav: () => void;
}

const TopNavbar: React.FC<TopNavbarProps> = ({ toggleSideNav }) => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<{email: string} | null>(null);
  
  useEffect(() => {
    // Get current user on component mount
    const user = authService.getCurrentUser();
    setCurrentUser(user);
  }, []);
  
  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };
  return (
    <header className="fixed top-0 left-0 right-0 bg-blue-900 text-white z-50 h-16 flex items-center justify-between px-4 shadow-md">
      <div className="flex items-center">
        <button 
          onClick={toggleSideNav} 
          className="mr-4 p-1 rounded-full hover:bg-blue-800 transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu size={24} />
        </button>
        <Link to="/" className="text-xl font-bold tracking-wider mr-8">MediCarePro</Link>
        
        <nav className="hidden md:flex space-x-6">
          <Link to="/" className="hover:text-yellow-300 transition-colors">Home</Link>
          <Link to="/face-scan" className="hover:text-yellow-300 transition-colors">Face Scan</Link>
          <Link to="/patient-dashboard" className="hover:text-yellow-300 transition-colors">Dashboard</Link>
          <Link to="/emergency" className="hover:text-yellow-300 transition-colors">Emergency</Link>
        </nav>
      </div>
      
      <div className="flex items-center space-x-4">
        <button className="p-1 rounded-full hover:bg-blue-800 transition-colors" aria-label="Health stats">
          <Heart size={20} />
        </button>
        <button className="p-1 rounded-full hover:bg-blue-800 transition-colors" aria-label="Notifications">
          <Bell size={20} />
        </button>
        <div className="relative group">
          <button className="p-1 rounded-full hover:bg-blue-800 transition-colors flex items-center" aria-label="Profile">
            <User size={20} />
            {currentUser && (
              <span className="ml-2 hidden md:inline text-sm">{currentUser.email}</span>
            )}
          </button>
        </div>
        <Link to="/appointments" className="hidden md:block bg-yellow-400 text-blue-900 px-4 py-2 rounded-md font-bold hover:bg-yellow-500 transition-colors">
          Book Appointment
        </Link>
        <button 
          onClick={handleLogout}
          className="flex items-center text-white hover:text-yellow-300 transition-colors"
          aria-label="Logout"
        >
          <LogOut size={20} />
          <span className="ml-1 hidden md:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default TopNavbar;