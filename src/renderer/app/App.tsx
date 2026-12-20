import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function App() {
  const pingQuery = useQuery({
    queryKey: ['app:ping'],
    queryFn: () => api.invoke('app:ping', { message: 'hello' }),
  });

  const infoQuery = useQuery({
    queryKey: ['app:getInfo'],
    queryFn: () => api.invoke('app:getInfo', {}),
  });

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-8 text-slate-900">
      <h1 className="text-2xl font-semibold tracking-tight">Biratech Reel Studio</h1>
      <p className="mt-2 text-sm text-slate-600">
        Phase 1.1 secure IPC foundation. Application features are not implemented yet.
      </p>
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-700 shadow-sm">
        <div>
          IPC Ping:{' '}
          {pingQuery.isLoading
            ? 'Loading...'
            : pingQuery.isError
              ? `Error: ${pingQuery.error.message}`
              : pingQuery.data?.pong
                ? `OK (${pingQuery.data.echo ?? ''})`
                : 'Unknown'}
        </div>
        <div className="mt-1">
          App Info:{' '}
          {infoQuery.isLoading
            ? 'Loading...'
            : infoQuery.isError
              ? `Error: ${infoQuery.error.message}`
              : infoQuery.data
                ? `${infoQuery.data.name} v${infoQuery.data.version} (${infoQuery.data.platform})`
                : 'Unknown'}
        </div>
      </div>
    </main>
  );
}
