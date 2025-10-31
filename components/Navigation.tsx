
import React from 'react';
import type { Tab } from '../types';
import { CameraIcon, StethoscopeIcon, FirstAidIcon, ClockIcon } from './icons';

interface NavigationProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const NavButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  const activeClass = isActive ? 'text-sky-500' : 'text-slate-500 hover:text-sky-500';
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center space-y-1 w-full transition-colors duration-200 ${activeClass}`}>
      {icon}
      <span className="text-xs font-medium">{label}</span>
      {isActive && <div className="w-1/2 h-0.5 bg-sky-500 rounded-full mt-1"></div>}
    </button>
  );
};

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'scanner', label: 'Scanner', icon: <CameraIcon className="w-6 h-6" /> },
    { id: 'symptoms', label: 'Symptoms', icon: <StethoscopeIcon className="w-6 h-6" /> },
    { id: 'firstaid', label: 'First Aid', icon: <FirstAidIcon className="w-6 h-6" /> },
    { id: 'reminders', label: 'Reminders', icon: <ClockIcon className="w-6 h-6" /> },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-slate-200 shadow-t-lg z-20">
      <div className="container mx-auto px-4 max-w-4xl h-16 flex justify-around items-center">
        {navItems.map(item => (
          <NavButton
            key={item.id}
            label={item.label}
            icon={item.icon}
            isActive={activeTab === item.id}
            onClick={() => setActiveTab(item.id)}
          />
        ))}
      </div>
    </nav>
  );
};

export default Navigation;