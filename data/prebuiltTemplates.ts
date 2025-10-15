import { Template } from '../types';

export const prebuiltTemplates: Template[] = [
  {
    id: 'prebuilt-blog-starter',
    name: 'Blog Post Starter',
    blocks: [
      {
        id: '1',
        type: 'core/heading',
        attributes: { content: 'The Journey Begins', level: 1, textAlign: 'center', color: '#1E293B', style: 'Large' },
      },
      {
        id: '2',
        type: 'core/image',
        attributes: { src: 'https://picsum.photos/id/10/1200/500', alt: 'A scenic road', style: 'Framed' },
      },
      {
        id: '3',
        type: 'core/paragraph',
        attributes: { content: 'This is the beginning of a beautiful story. Start by editing this text to share your thoughts, experiences, or ideas with the world. A great story has a captivating introduction that draws the reader in.' },
      },
       {
        id: '4',
        type: 'core/paragraph',
        attributes: { content: 'Feel free to add more blocks like galleries, quotes, or dividers to structure your content and make it more engaging. Happy writing!', style: 'Lead' },
      },
      {
        id: '5',
        type: 'core/button',
        attributes: { text: 'Read More...', url: '#', alignment: 'center', style: 'Outline' },
      }
    ]
  },
  {
    id: 'prebuilt-feature-section',
    name: 'Feature Section',
    blocks: [
        {
            id: '1',
            type: 'core/heading',
            attributes: { content: 'Discover Our Features', level: 2, textAlign: 'center', color: '#1E293B', style: 'Default' },
        },
        {
            id: '2',
            type: 'core/paragraph',
            attributes: { content: 'Explore the powerful features that make our product unique and user-friendly.', textAlign: 'center', style: 'Lead' },
        },
        {
            id: '3',
            type: 'core/spacer',
            attributes: { height: 32 },
        },
        {
            id: '4',
            type: 'custom/cta',
            attributes: {
                heading: 'Ready to Get Started?',
                text: 'Sign up today and experience the difference for yourself.',
                buttonText: 'Sign Up Now',
                buttonUrl: '#',
                backgroundColor: '#1E293B',
                textColor: '#F1F5F9',
            }
        }
    ]
  },
   {
    id: 'prebuilt-gallery-showcase',
    name: 'Gallery Showcase',
    blocks: [
        {
            id: '1',
            type: 'core/heading',
            attributes: { content: 'Our Portfolio', level: 2, textAlign: 'center' },
        },
        {
            id: '2',
            type: 'core/gallery',
            attributes: {
                images: [
                    { src: 'https://picsum.photos/id/1025/400/400', alt: 'Dog' },
                    { src: 'https://picsum.photos/id/237/400/400', alt: 'Another Dog' },
                    { src: 'https://picsum.photos/id/1062/400/400', alt: 'Landscape' },
                    { src: 'https://picsum.photos/id/1074/400/400', alt: 'Waves' },
                ],
                columns: 2,
                spacing: 16,
                backgroundColor: '#F1F5F9',
            }
        }
    ]
  }
];