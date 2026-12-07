import { useDispatch } from 'react-redux';
import { products } from '../data/products';
import { addItem } from '../redux/cartSlice';
import { showToast } from '../redux/uiSlice';

export default function ProductList() {
  const dispatch = useDispatch();

  const ajouter = (product) => {
    dispatch(addItem(product)); // 1. UI -> 2. action { type: 'cart/addItem', payload } -> 3. reducer -> 4. store
    dispatch(showToast(`${product.name} ajouté au panier`)); // Défi 3
  };

  return (
    <section className="card">
      <h2>Catalogue</h2>
      {products.map((product) => (
        <div key={product.id} className="ligne">
          <span>{product.name} <span className="prix">{product.price} DT</span></span>
          {/* Toujours une fonction fléchée : onClick={dispatch(...)} s'exécuterait pendant le rendu */}
          <button className="principal" onClick={() => ajouter(product)}>+ Ajouter</button>
        </div>
      ))}
    </section>
  );
}
