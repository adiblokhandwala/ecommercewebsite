import { redirect } from 'next/navigation';

// This was a test page that always charged a fixed $50 without creating an order.
// Real payments go through /cart-checkout and /buy/<id>
export default function Page() {
  redirect('/cart-checkout');
}
