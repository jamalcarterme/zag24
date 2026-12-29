import Legal from '@/components/Legal';
export const metadata = { title: 'Privacy Policy | Zag24' };
const S = [
  ['Who we are', 'Zag24 ("we", "us") runs the Zag24 website. This policy explains how we collect and use personal data on the Zag24 website, in line with the Nigeria Data Protection Act 2023.'],
  ['What we collect', 'Account details: your name, email and password. Food preferences: diet, allergies, meals you plan for and pepper level. Delivery details: your delivery address, phone number and the map location you pin. Activity: orders, subscriptions and notifications. Payments: processed by Paystack; we do not see or store your card details. For kitchens: kitchen name, phone, location, opening hours and food pictures. We also keep a session cookie and security logs.'],
  ['How we use it', 'We use your data to run your account, plan and deliver meals, verify payments, send in-app notifications, keep the platform safe and fix problems.'],
  ['Who can see it', 'Kitchens see only what they need to prepare and deliver your order, such as your name, address and chosen meals. Zag24 administrators can see accounts, orders and payments to run the platform. A rider who takes your delivery sees your name, phone, address and pinned location. OpenStreetMap provides the map and processes place searches. We do not sell your personal data. We may share data with hosting providers who work for us, or where the law requires it.'],
  ['Payments', 'Payments are processed by Paystack. We do not collect or store card numbers on Zag24. We keep the payment reference and amount to record your payment.'],
  ['Cookies', 'We use an essential cookie to keep you logged in. We do not use advertising cookies.'],
  ['Security and retention', 'We protect data with access controls, encrypted connections and hashed passwords. No system is completely secure, so please choose a strong password. We keep your data while your account is active and for as long as needed for our records or the law.'],
  ['Your rights', 'You can ask to see, correct or delete your data, object to certain uses, or withdraw your consent. You can also complain to the Nigeria Data Protection Commission.'],
  ['Children', 'Zag24 is not meant for children under 16, and we do not knowingly collect their data.'],
  ['Changes', 'We may update this policy. The date at the top shows when it last changed.'],
];
export default function Page() { return <Legal title="Privacy Policy" intro="Your privacy matters to us. Here is what we do with your information." sections={S} />; }
