export interface GlossaryCategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface GlossaryCategory extends GlossaryCategoryRef {
  termsCount: number;
}

export interface GlossaryCategoryData {
  name: string;
  slug: string;
}
