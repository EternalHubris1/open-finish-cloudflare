import { setDefaultOptions } from 'date-fns';
import { ru } from 'date-fns/locale/ru';
import { createRoot } from 'react-dom/client';

import App from './App';

import './index.css';

setDefaultOptions({locale: ru});

createRoot(document.getElementById('root')!).render(<App />);
