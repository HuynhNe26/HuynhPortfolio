export const PREFILL_PRODUCT_ORDER_EVENT = 'hh:prefill-product-order';

export interface ProductOrderPayload {
  title: string;
  slug: string;
}

export function buildProductOrderMessage(title: string, lang: 'vi' | 'en'): string {
  const cleanTitle = title.trim();
  if (lang === 'en') {
    return `Hi Nguyen Hoang Huynh, I am interested in "${cleanTitle}" and would love a consultation to build a similar product tailored to my needs. Could you please share the implementation plan, estimated timeline, and pricing?`;
  }
  return `Xin chào Nguyễn Hoàng Huynh, tôi quan tâm đến sản phẩm "${cleanTitle}" và muốn được tư vấn xây dựng một sản phẩm tương tự theo nhu cầu của mình. Mong bạn chia sẻ thêm về phương án triển khai, thời gian hoàn thành và chi phí dự kiến nhé!`;
}

export function buildProductOrderHref(title: string, slug: string): string {
  const params = new URLSearchParams({
    order: slug,
    product: title,
  });
  return `/?${params.toString()}#contact`;
}

export function triggerHomeProductOrder(title: string, slug: string): boolean {
  if (typeof window === 'undefined') return false;
  const contactSection = document.getElementById('contact');
  if (!contactSection) return false;

  window.dispatchEvent(
    new CustomEvent<ProductOrderPayload>(PREFILL_PRODUCT_ORDER_EVENT, {
      detail: { title, slug },
    })
  );

  contactSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
  return true;
}
