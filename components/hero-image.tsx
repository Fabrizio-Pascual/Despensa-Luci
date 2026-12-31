'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1645567454567-901dc409551b?q=80&w=1600&auto=format&fit=crop'

export function HeroImage() {
  const [opacity, setOpacity] = useState(1)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      const el = wrapperRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      // Cuando el elemento sale de la vista hacia arriba, se va desvaneciendo.
      const fadeDistance = rect.height * 0.9 || 400
      const hiddenBy = -rect.top
      const next = 1 - Math.min(Math.max(hiddenBy / fadeDistance, 0), 1)
      setOpacity(next)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    // Antes tenía "hidden md:block": en el celular la imagen directamente no se mostraba.
    // Ahora se ve siempre: ocupa todo el recuadro en celular y el 52% derecho en pantallas grandes.
    <div
      ref={wrapperRef}
      className="pointer-events-none absolute inset-0 -z-0 transition-opacity duration-300 ease-out"
      style={{ opacity }}
    >
      <div className="absolute right-0 top-0 h-full w-full md:w-[52%]">
        <Image
          src={HERO_IMAGE_URL}
          alt="Frascos con legumbres y cereales de la despensa"
          fill
          priority
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 700px"
        />
        {/* Degradado lateral: solo en pantallas grandes, donde la imagen se funde con el fondo */}
        <div
          className="absolute inset-0 hidden md:block"
          style={{ background: 'linear-gradient(to left, transparent 45%, var(--color-background) 100%)' }}
        />
        {/* Degradado arriba/abajo para que no queden cortes bruscos */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to top, var(--color-background) 0%, transparent 30%, transparent 80%, var(--color-background) 100%)' }}
        />
      </div>
    </div>
  )
}
