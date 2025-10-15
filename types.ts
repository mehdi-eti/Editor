import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface Block {
  id: string;
  type: string;
  attributes: Record<string, any>;
}

export interface BlockStyle {
  name: string;
  className: string;
}

export interface BlockConfig {
  name:string;
  type: string;
  icon: LucideIcon;
  category: string;
  edit: React.FC<BlockEditProps>;
  settings?: React.FC<BlockSettingsProps>;
  defaultAttributes: Record<string, any>;
  styles?: BlockStyle[];
}

export interface BlockEditProps {
  block: Block;
  onChange: (newAttributes: Record<string, any>) => void;
}

export interface BlockSettingsProps {
    block: Block;
    onChange: (newAttributes: Record<string, any>) => void;
}

export interface RobotsMeta {
  noindex: boolean;
  nofollow: boolean;
  noarchive: boolean;
}

export interface PageSettings {
  seoTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalUrl: string;
  robots: RobotsMeta;
  permalink: string;
  featuredImage: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCardType: 'summary' | 'summary_large_image';
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
}

export interface EditorState {
  blocks: Block[];
  selectedBlockId: string | null;
  blockSpacing: number;
  previewDevice: 'desktop' | 'tablet' | 'mobile';
  pageSettings: PageSettings;
}

export interface Template {
  id: string;
  name: string;
  blocks: Block[];
}
