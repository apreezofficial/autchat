import type { Metadata } from 'next';
import PricingPlans from '@/components/marketing/PricingPlans';

export const metadata: Metadata = {
  title: 'Pricing · autchat',
  description: 'Compare the draft Free, Growth and Enterprise plans for autchat.',
  openGraph: { title: 'Pricing · autchat', description: 'Compare the draft autchat plans.' },
};

export default function Pricing() {
  return <PricingPlans />;
}
