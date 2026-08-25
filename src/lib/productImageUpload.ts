export const PRODUCT_IMAGE_UPLOAD_LIMIT_BYTES = 5 * 1024 * 1024;
export const PRODUCT_IMAGE_UPLOAD_ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const DATA_IMAGE_URL_PATTERN = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i;

export const formatFileSize = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / (1024 ** index);
  return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
};

export const getAllowedProductImageMimeTypesLabel = () => PRODUCT_IMAGE_UPLOAD_ALLOWED_MIME_TYPES
  .map((type) => type.replace('image/', '').toUpperCase())
  .join(', ');

export const validateProductImageFile = (file: Pick<File, 'size' | 'type'>) => {
  if (!PRODUCT_IMAGE_UPLOAD_ALLOWED_MIME_TYPES.includes(file.type)) {
    return `Please upload a ${getAllowedProductImageMimeTypesLabel()} image.`;
  }

  if (file.size > PRODUCT_IMAGE_UPLOAD_LIMIT_BYTES) {
    return `Please upload an image smaller than ${formatFileSize(PRODUCT_IMAGE_UPLOAD_LIMIT_BYTES)}.`;
  }

  return '';
};

const estimateBase64DataSize = (base64Value: string) => {
  const trimmed = base64Value.replace(/\s+/g, '');
  if (!trimmed) {
    return 0;
  }

  const padding = trimmed.endsWith('==') ? 2 : trimmed.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((trimmed.length * 3) / 4) - padding);
};

export const validateProductImageDataUrl = (dataUrl: string) => {
  const match = String(dataUrl || '').trim().match(DATA_IMAGE_URL_PATTERN);
  if (!match) {
    return 'Please upload a JPEG, PNG, or WebP image.';
  }

  const mimeType = match[1].toLowerCase();
  if (!PRODUCT_IMAGE_UPLOAD_ALLOWED_MIME_TYPES.includes(mimeType)) {
    return `Please upload a ${getAllowedProductImageMimeTypesLabel()} image.`;
  }

  const estimatedSize = estimateBase64DataSize(match[2]);
  if (estimatedSize > PRODUCT_IMAGE_UPLOAD_LIMIT_BYTES) {
    return `Please upload an image smaller than ${formatFileSize(PRODUCT_IMAGE_UPLOAD_LIMIT_BYTES)}.`;
  }

  return '';
};

