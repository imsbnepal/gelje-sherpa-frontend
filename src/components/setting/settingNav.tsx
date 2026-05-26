import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";

const SettingsNav = () => {
  const navigate = useNavigate();
  const location = useLocation(); 
  const [menuOpen, setMenuOpen] = useState(false);

  const navigationItems = [

    { label: "Security", href: "/home/settings" },
  ];

  const handleNavigate = (href: string) => {
    navigate(href);
    setMenuOpen(false); 
  };

  return (
    <header className="bg-white shadow-md p-2 flex justify-between items-center">
      <h2 className="text-2xl font-semibold">Settings</h2>

      {/* Desktop nav */}
      <nav className="hidden md:flex space-x-6">
        {navigationItems.map(({ label, href }) => {
          const isActive = location.pathname === href;

          return (
            <div
              key={label}
              className={`font-medium cursor-pointer ${isActive ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
                }`}
              onClick={() => handleNavigate(href)}
            >
              {label}
            </div>
          );
        })}
      </nav>

      {/* Mobile hamburger */}
      <button
        className="md:hidden text-gray-600 focus:outline-none"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label="Toggle menu"
      >
        {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="fixed top-0 left-0 h-full w-64 bg-white shadow-md flex flex-col md:hidden z-50 transition-transform duration-300">
          <div className="flex justify-end p-4">
            <FiX
              size={24}
              className="text-gray-600 cursor-pointer"
              onClick={() => setMenuOpen(false)}
            />
          </div>

          {navigationItems.map(({ label, href }) => {
            const isActive = location.pathname === href;

            return (
              <div
                key={label}
                className={`px-4 py-3 border-b border-gray-200 font-medium cursor-pointer ${isActive ? "text-blue-600" : "text-gray-700 hover:bg-blue-50"
                  }`}
                onClick={() => handleNavigate(href)}
              >
                {label}
              </div>
            );
          })}
        </nav>
      )}

    </header>
  );
};

export default SettingsNav;
