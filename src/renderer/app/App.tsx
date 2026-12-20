import { HashRouter } from 'react-router';
import { ToastProvider } from '../design-system';
import { AppRoutes } from './routes';

export function App() {
  return (
    <ToastProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </ToastProvider>
  );
}
