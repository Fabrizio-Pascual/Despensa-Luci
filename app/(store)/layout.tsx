import { ReactNode } from 'react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { CartProvider } from '@/components/cart-context'
import { MobileBottomNav } from '@/components/mobile-bottom-nav'
import { StoreClosedBanner } from '@/components/store-closed-banner'
import { DiscountProvider } from '@/components/discount-price'
import { DiscountBanner } from '@/components/discount-banner'

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <DiscountProvider>
      <div className="flex flex-col min-h-screen">
        <Header />
        <StoreClosedBanner />
        <DiscountBanner />
        <main className="flex-1 pb-20 md:pb-0">
          {children}
        </main>
        <Footer />
        <MobileBottomNav />
      </div>
      </DiscountProvider>
    </CartProvider>
  )
}