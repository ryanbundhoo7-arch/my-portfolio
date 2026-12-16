export interface Link {
  label: string;
  url: string;
}

export interface Profile {
  name: string;
  role: string;
  bio: string[];
  email: string;
  photo: string;
  links: Link[];
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  year: number;
  tags: string[];
  url?: string;
}
