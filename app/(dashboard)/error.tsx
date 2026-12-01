'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[App Error]', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20">
      <AlertTriangle className="h-12 w-12 text-destructive" />
      <h2 className="text-xl font-semibold">Có lỗi xảy ra</h2>
      <p className="text-muted-foreground text-center max-w-md">
        {error.message || 'Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.'}
      </p>
      <button onClick={reset} className="btn-primary">
        Thử lại
      </button>
    </div>
  );
}
