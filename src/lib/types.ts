export interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string;
  price: string | null;
  image_url: string | null;
  affiliate_url: string | null;
  featured: boolean;
  sort_order: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string | null;
  category: string;
  cover_image_url: string | null;
  published_at: string;
  is_draft: boolean;
}

export interface Activity {
  id: string;
  title: string;
  activity_type: string;
  location: string | null;
  park_reference: string | null;
  activity_date: string | null;
  description: string | null;
  contacts_made: number | null;
  image_url: string | null;
}

export interface ShackEquipment {
  id: string;
  name: string;
  equipment_type: string;
  description: string | null;
  image_url: string | null;
  specs: string | null;
  sort_order: number;
}
