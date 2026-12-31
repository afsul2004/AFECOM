export const PRODUCT_PLACEHOLDER_SRC = `${import.meta.env.BASE_URL}product-placeholder.svg`;

export function handleProductImageError(event) {
  const img = event.currentTarget;
  img.onerror = null;
  img.src = PRODUCT_PLACEHOLDER_SRC;
}
