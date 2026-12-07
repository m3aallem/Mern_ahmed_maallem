import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addItem, removeItem, clearCart, applyPromoCode } from '../redux/cartSlice';

export default function Cart() {
  const { items, totalCount, totalPrice, discountPercent, promoMessage } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const [code, setCode] = useState(''); // état LOCAL : seul ce composant en a besoin

  const totalRemise = totalPrice * (1 - discountPercent / 100);

  return (
    <section className="card">
      <h2>Mon panier</h2>
      {items.length === 0 && <p className="vide">Le panier est vide.</p>}

      {items.map((item) => (
        <div key={item.id} className="ligne">
          <span>{item.name} <span className="prix">{item.price} DT x {item.quantity}</span></span>
          <span>
            <button onClick={() => dispatch(removeItem(item.id))}>-</button>
            <button onClick={() => dispatch(addItem(item))}>+</button>
          </span>
        </div>
      ))}

      <p>Nombre d'articles : <strong>{totalCount}</strong></p>
      <p className="total">Total : {totalPrice} DT</p>
      {discountPercent > 0 && (
        <p className="remise">Après remise (-{discountPercent} %) : {totalRemise} DT</p>
      )}

      {/* Défi 2 : code promo */}
      <div className="promo">
        <input placeholder="Code promo" value={code} onChange={(e) => setCode(e.target.value)} />
        <button onClick={() => dispatch(applyPromoCode(code))}>Appliquer</button>
      </div>
      {promoMessage && <p className={discountPercent > 0 ? 'remise' : 'vide'}>{promoMessage}</p>}

      <button onClick={() => dispatch(clearCart())} disabled={items.length === 0}>Vider le panier</button>
    </section>
  );
}
