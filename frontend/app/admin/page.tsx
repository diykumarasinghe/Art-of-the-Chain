'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminPageRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/dashboard');
  }, [router]);

  return (
    <div className="flex h-screen items-center justify-center bg-white">
      <div className="animate-spin h-8 w-8 border-3 border-purple-primary border-t-transparent rounded-full" />
    </div>
  );
}
