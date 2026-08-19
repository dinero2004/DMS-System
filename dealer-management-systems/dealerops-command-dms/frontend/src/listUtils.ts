export function clampPage(page: number, total: number, pageSize: number) {
  return Math.min(Math.max(page, 1), Math.max(1, Math.ceil(total / pageSize)))
}

export function pageItems<T>(items: T[], page: number, pageSize: number) {
  const safePage = clampPage(page, items.length, pageSize)
  return items.slice((safePage - 1) * pageSize, safePage * pageSize)
}
