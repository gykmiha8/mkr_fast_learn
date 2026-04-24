import { NavLink } from 'react-router-dom';
import { Home, BookOpen, UserCircle, Archive } from 'lucide-react';
import { useAppState } from '../store/AppContext';

const Navbar = () => {
  const { isMonkMode } = useAppState();

  if (isMonkMode) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 flex justify-around p-3 z-50 shadow-sm">
      <div className="max-w-md w-full flex justify-around">
        <NavLink to="/" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
          <Home size={20} />
          <span className="text-[10px] font-bold uppercase mt-1">Home</span>
        </NavLink>
        <NavLink to="/browse" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
          <BookOpen size={20} />
          <span className="text-[10px] font-bold uppercase mt-1">Browse</span>
        </NavLink>
        <NavLink to="/vault" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
          <Archive size={20} />
          <span className="text-[10px] font-bold uppercase mt-1">Vault</span>
        </NavLink>
        <NavLink to="/mentor" className={({ isActive }) => `flex flex-col items-center ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
          <UserCircle size={20} />
          <span className="text-[10px] font-bold uppercase mt-1">Mentor</span>
        </NavLink>
      </div>
    </nav>
  );
};

export default Navbar;
