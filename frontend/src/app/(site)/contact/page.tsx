import { permanentRedirect } from 'next/navigation';

export default async function ContactRedirectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(resolved || {})) {
    if (typeof value === 'string' && value) {
      qs.set(key, value);
    } else if (Array.isArray(value) && value[0]) {
      qs.set(key, value[0]);
    }
  }
  const query = qs.toString();
  permanentRedirect(query ? `/?${query}#contact` : '/#contact');
}
