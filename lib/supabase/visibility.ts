/**
 * Ayudante para la columna `categories.is_visible`.
 *
 * Si la columna todavía no existe en la base (no se corrió la migración
 * `supabase/migration_categorias_visibles.sql`), Supabase devuelve error y
 * la tienda quedaba vacía sin avisar. Con este ayudante intentamos primero
 * con el filtro y, si falla POR ESA COLUMNA, repetimos la consulta sin filtro:
 * la tienda sigue mostrando todo hasta que se cree la columna.
 */

type SupabaseLikeError = { code?: string; message?: string } | null | undefined

export function isMissingVisibleColumn(error: SupabaseLikeError): boolean {
  if (!error) return false
  // 42703 = "undefined_column" de Postgres. También chequeamos el texto por
  // si PostgREST lo devuelve con otro código al filtrar por una relación.
  return error.code === '42703' || /is_visible/i.test(error.message ?? '')
}

/**
 * Corre `run(true)` (con el filtro de visibilidad). Si falla porque falta la
 * columna, corre `run(false)` (sin filtro). Cualquier otro error se devuelve tal cual.
 */
// El cliente de Supabase de esta tienda no está tipado con las tablas, así que
// las filas son "any" de todas formas: tipamos el resultado de forma simple.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type QueryResult = { data: any; error: SupabaseLikeError }

export async function withVisibleFallback(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  run: (filterVisible: boolean) => PromiseLike<any>,
): Promise<QueryResult> {
  const first: QueryResult = await run(true)
  if (isMissingVisibleColumn(first?.error)) {
    console.warn(
      '[tienda] Falta la columna categories.is_visible. Corré supabase/migration_categorias_visibles.sql en Supabase.',
    )
    return run(false)
  }
  return first
}
