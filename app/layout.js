import './globals.css';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import BottomNav from '@/components/BottomNav';
import { SHOP } from '@/lib/config';

export const metadata = { title: `${SHOP} | Fresh Handmade Cakes in Dhaka`, description: 'Order birthday, wedding, chocolate, fruit cakes, cheesecakes and cupcakes online.' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Courgette&family=Jost:wght@400;500;600;700&family=Lato:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-white font-sans text-ink antialiased">
        <Providers>
          <Navbar />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <CartDrawer />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
