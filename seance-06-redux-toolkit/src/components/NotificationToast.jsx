import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideToast } from '../redux/uiSlice';

// Défi 3 : notification verte visible 3 secondes
export default function NotificationToast() {
  const { message, visible } = useSelector((state) => state.ui);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(() => dispatch(hideToast()), 3000);
    return () => clearTimeout(id); // nettoyage si un nouveau toast arrive avant la fin
  }, [visible, message, dispatch]);

  if (!visible) return null;
  return <div className="toast">✔ {message}</div>;
}
