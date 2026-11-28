import type { ReactNode } from 'react';
import Shell from '@/components/dashboard/Shell';
import './dashboard.css';

export const metadata = { title: 'Dashboard · autchat' };

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
