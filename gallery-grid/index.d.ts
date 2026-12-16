export interface FieldplatePhoto {
  id: string;
  src: string;
  title: string;
  category: string;
  place?: string;
  alt?: string;
  ratio?: number;
  shape?: 'tall' | 'wide' | 'square';
}
export declare class FieldplateGalleryGrid extends HTMLElement {
  photos: readonly FieldplatePhoto[];
}
declare global {
  interface HTMLElementTagNameMap {
    'fieldplate-gallery-grid': FieldplateGalleryGrid;
  }
}
