import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCloudinaryUrlByFileName } from '@/utils/cloudinary-urls';

const logo =
  'https://res.cloudinary.com/dmng0pqkx/image/upload/v1777306818/portfolio/portfolio/logo_dot.png';
const navItems = [
  { label: 'Work', href: '/#work' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleNav = (href: string) => {
    setOpen(false);
    if (href.startsWith('/#')) {
      const hash = href.slice(1);
      if (location.pathname === '/') {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/' + hash);
      }
    } else {
      navigate(href);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 md:px-12  flex items-center justify-between bg-background/80 backdrop-blur-md border-b border-border/50">
      <button onClick={() => handleNav('/')} className="flex items-center">
        <img
          src={logo}
          alt="Logo"
          className="h-16 md:h-20 w-auto object-contain"
        />
      </button>

      {/* Desktop */}
      <div className="hidden md:flex items-center gap-10">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => handleNav(item.href)}
            className="nav-link"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Mobile toggle */}
      <button
        className="md:hidden text-foreground"
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile menu */}
      {open && (
        <div className="absolute top-full left-0 right-0 bg-background border-b border-border p-6 flex flex-col gap-6 md:hidden animate-fade-slow">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNav(item.href)}
              className="nav-link text-base text-left"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
