import Image, { type ImageProps } from 'next/image';
import { isGeneratedImage } from '@/lib/images/tile-url';

/**
 * `next/image` ustidagi yupqa qatlam.
 *
 * Generatsiya qilingan SVG rasmlar optimizatsiya qilinmaydi: ular allaqachon
 * bir necha KB va vektor — Next ning rasm optimizatoriga uzatish faqat
 * ortiqcha CPU va SVG uchun `dangerouslyAllowSVG` bayrogʻini talab qilardi.
 * Storage'dagi haqiqiy fotosuratlar esa odatdagidek optimizatsiya qilinadi.
 */
export function SmartImage({ src, alt, ...props }: ImageProps) {
  const unoptimized = typeof src === 'string' && isGeneratedImage(src);
  return <Image src={src} alt={alt} unoptimized={unoptimized} {...props} />;
}
