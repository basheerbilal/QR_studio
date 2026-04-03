export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  whatsapp?: string;
  youtube?: string;
  twitter?: string;
  linkedin?: string;
  tiktok?: string;
  snapchat?: string;
  telegram?: string;
}

export interface UserProfile {
  id?: string;
  name: string;
  bio: string;
  links: SocialLinks;
  theme: 'light' | 'dark' | 'gradient' | 'glass';
  customDomain?: string;
  createdAt: any;
}
