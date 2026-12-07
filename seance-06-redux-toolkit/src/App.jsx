import { useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import ProductList from './components/ProductList';
import Cart from './components/Cart';
import NotificationToast from './components/NotificationToast';

export default function App() {
  const { theme } = useTheme(); // lecture du contexte : 0 prop transmise

  // La classe "light" ou "dark" choisit les couleurs définies dans index.css
  return (
    <div className={`app ${theme}`}>
      <Navbar />
      <main className="page">
        <ProductList />
        <Cart />
      </main>
      <NotificationToast />
    </div>
  );
}
