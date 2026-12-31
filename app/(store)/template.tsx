/**
 * El template se vuelve a montar en cada navegación: así cada pantalla
 * entra con una animación corta en vez de aparecer de golpe.
 */
export default function StoreTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>
}
