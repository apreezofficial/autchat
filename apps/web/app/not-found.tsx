import { PrimaryButton } from '@/components/Buttons';
import styles from './(site)/marketing.module.css';

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1>Page not found</h1>
      <p>Check the address or return to the autchat homepage.</p>
      <PrimaryButton href="/">Go to homepage</PrimaryButton>
    </main>
  );
}
