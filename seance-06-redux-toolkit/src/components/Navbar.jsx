import { useSelector } from 'react-redux';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  // useContext pour le thème (donnée stable)...
  const { theme, toggleTheme } = useTheme();
  // ...et useSelector pour le panier : la Navbar ne se re-rend que si totalCount change
  const totalCount = useSelector((state) => state.cart.totalCount);

  return (
    <nav className="navbar">
      <h1>TechStore</h1>
      <button onClick={toggleTheme}>
        {theme === 'light' ? 'Mode sombre' : 'Mode clair'}
      </button>
      <span className="badge">Panier : {totalCount}</span>
    </nav>
  );
}
