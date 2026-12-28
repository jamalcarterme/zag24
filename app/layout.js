import './globals.css';
import ActionErrors from '@/components/ActionErrors';
import PaystackReturn from '@/components/PaystackReturn';
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'], variable: '--inter' });
export const metadata = { title: 'Zag24: Your food subscription, planned your way', description: 'Plan your meals, buy any number of plates and pay once. The more you buy, the less each meal costs.' };
export default function Layout({ children }) {
  return <html lang="en" className={inter.variable}><body>{children}<PaystackReturn /><ActionErrors /></body></html>;
}
