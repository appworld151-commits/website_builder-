export type PageBlockType = "heading" | "paragraph" | "button" | "image" | "container";

export type PageBlock = {
  id: string;
  type: PageBlockType;
  props: Record<string, string | number | boolean | null>;
  children?: PageBlock[];
};

export type WebsitePage = {
  id: string;
  title: string;
  slug: string;
  blocks: PageBlock[];
};

export type WebsiteDocument = {
  schemaVersion: 1;
  id: string;
  name: string;
  theme: { mode: "light" | "dark"; primaryColor: string; fontFamily: string };
  pages: WebsitePage[];
  updatedAt: string;
};
