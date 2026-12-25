import Legal from '@/components/Legal';
export const metadata = { title: 'Terms and Conditions | Zag24' };
const S = [
  ['Agreement', 'These terms apply when you use Zag24, which is run by Zag24 ("we", "us"). By creating an account or placing an order, you agree to them.'],
  ['Accounts', 'Give accurate details and keep your password safe. You are responsible for activity on your account. Kitchens must be approved by a Zag24 administrator before they can sell.'],
  ['Meal plans and orders', 'You choose meals and delivery dates. An order or subscription becomes active only after we verify your payment. Prices are set by kitchens, and meal availability can change.'],
  ['Payments', 'You pay by bank transfer to the account shown at checkout, then submit your sender name and transfer reference. Administrators verify each transfer. Unverified payments do not activate an order. Submitting false payment details may lead to suspension.'],
  ['Delivery', 'Delivery times are estimates. Please give a correct address and be reachable. You can follow each order’s status in your dashboard.'],
  ['Cancellations and refunds', 'Contact us before the kitchen starts preparing your meal. Cancellation and refund decisions depend on whether preparation has started and are made by Zag24.'],
  ['Kitchens', 'Kitchens are responsible for food safety, accurate descriptions and prices, and following the law. We may reject, suspend or remove a kitchen that breaks these terms. By uploading pictures, kitchens let us display them on Zag24.'],
  ['Acceptable use', 'Do not commit fraud, submit false payment confirmations, abuse others, or try to break or misuse the platform.'],
  ['Brand and ownership', 'The Zag24 name, logo and brand belong to Zag24. You may not use them without our written permission.'],
  ['Allergies and liability', 'Zag24 is a platform that connects customers with kitchens. Always confirm allergen details with the kitchen. To the extent the law allows, we are not liable for indirect losses or for food prepared by kitchens.'],
  ['Changes and governing law', 'We may update these terms, and the date above shows the latest version. These terms are governed by the laws of the Federal Republic of Nigeria.'],
];
export default function Page() { return <Legal title="Terms and Conditions" intro="Please read these terms before using Zag24." sections={S} />; }
