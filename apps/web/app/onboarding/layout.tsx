import type { ReactNode } from 'react';
import ChatWidget from '@/components/widget/ChatWidget';

export const metadata = { title: 'Set up your workspace · autchat' };

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <ChatWidget />
    </>
  );
}
