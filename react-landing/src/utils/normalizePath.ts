/** Drops trailing slashes ("/about-us/" → "/about-us"), so a page opened either way is recognised as the same page. */
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}
