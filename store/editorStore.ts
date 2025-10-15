import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Block, EditorState, PageSettings } from '../types';
import { blockRegistry } from '../blocks';
import { v4 as uuidv4 } from 'uuid';

interface HistoryState {
  past: EditorState[];
  present: EditorState;
  future: EditorState[];
}

interface EditorStore extends HistoryState {
  addBlock: (type: string, index: number) => void;
  updateBlockAttributes: (blockId: string, attributes: Record<string, any>) => void;
  removeBlock: (blockId: string) => void;
  duplicateBlock: (blockId: string) => void;
  selectBlock: (blockId: string | null) => void;
  moveBlock: (fromIndex: number, toIndex: number) => void;
  setBlocks: (blocks: Block[]) => void;
  setBlockSpacing: (spacing: number) => void;
  setPreviewDevice: (device: 'desktop' | 'tablet' | 'mobile') => void;
  updatePageSettings: (settings: Partial<PageSettings>) => void;
  undo: () => void;
  redo: () => void;
}

const initialPageSettings: PageSettings = {
  seoTitle: 'Sample Page | Site Name',
  metaDescription: 'A sample page for testing SEO. This description provides a brief overview of the content and purpose of the page for search engines and users.',
  metaKeywords: 'seo, wordpress, sample',
  canonicalUrl: 'https://example.com/sample-page',
  robots: { noindex: false, nofollow: false, noarchive: false },
  permalink: 'sample-page',
  featuredImage: 'https://picsum.photos/id/1015/1200/630',
  ogTitle: 'Sample Page for Social Sharing',
  ogDescription: 'This is the Open Graph description, which will be shown on platforms like Facebook.',
  ogImage: 'https://picsum.photos/id/1016/1200/630',
  twitterCardType: 'summary_large_image',
  twitterTitle: 'Sample Page for Twitter',
  twitterDescription: 'A concise description for when this page is shared on Twitter.',
  twitterImage: 'https://picsum.photos/id/1018/1200/600',
};


const initialEditorState: EditorState = {
  blocks: [
    {
      id: uuidv4(),
      type: 'core/heading',
      attributes: { content: 'Page Settings Sidebar Added!', level: 1, textAlign: 'left' },
    },
    {
      id: uuidv4(),
      type: 'core/paragraph',
      attributes: { content: 'You can now manage SEO and other page-level settings from the new "Page" tab in the right sidebar.' },
    }
  ],
  selectedBlockId: null,
  blockSpacing: 8, // Default spacing (8px)
  previewDevice: 'desktop',
  pageSettings: initialPageSettings,
};

// Helper function to recursively clone a block and its descendants with new UUIDs
const cloneBlockWithNewIds = (block: Block): Block => {
    const newBlock: Block = { ...block, id: uuidv4() };

    if (block.attributes.innerBlocks && Array.isArray(block.attributes.innerBlocks)) {
        // Handle nested arrays (like in Columns block: Block[][])
        if (block.attributes.innerBlocks.every(Array.isArray)) {
             newBlock.attributes = {
                ...block.attributes,
                innerBlocks: block.attributes.innerBlocks.map((column: Block[]) => 
                    column.map(innerBlock => cloneBlockWithNewIds(innerBlock))
                )
            };
        } else { // Handle flat arrays (like in Group, Accordion blocks: Block[])
            newBlock.attributes = {
                ...block.attributes,
                innerBlocks: block.attributes.innerBlocks.map((innerBlock: Block) => 
                    cloneBlockWithNewIds(innerBlock)
                )
            };
        }
    } else if (block.attributes.items && Array.isArray(block.attributes.items)) {
        // Handle blocks like Accordion with 'items' that contain innerBlocks
        newBlock.attributes = {
            ...block.attributes,
            items: block.attributes.items.map((item: any) => ({
                ...item,
                id: uuidv4(), // Accordion items also have IDs
                innerBlocks: item.innerBlocks ? item.innerBlocks.map((innerBlock: Block) => cloneBlockWithNewIds(innerBlock)) : []
            }))
        };
    } else if (block.attributes.slides && Array.isArray(block.attributes.slides)) {
        // Fix: Added logic to handle duplicating Slider blocks.
        // This recursively clones each slide and its innerBlocks with new unique IDs.
        newBlock.attributes = {
            ...block.attributes,
            slides: block.attributes.slides.map((slide: any) => ({
                ...slide,
                id: uuidv4(), // Slides also have IDs
                innerBlocks: slide.innerBlocks ? slide.innerBlocks.map((innerBlock: Block) => cloneBlockWithNewIds(innerBlock)) : []
            }))
        };
    }


    return newBlock;
};


const useEditorStore = create<EditorStore>()(
  devtools((set, get) => ({
    past: [],
    present: initialEditorState,
    future: [],

    setBlocks: (blocks: Block[]) => {
      set(state => {
        const newPresent: EditorState = { ...state.present, blocks };
        return {
          past: [...state.past, state.present],
          present: newPresent,
          future: [],
        }
      });
    },

    setBlockSpacing: (spacing: number) => {
        set(state => ({
            ...state,
            present: { ...state.present, blockSpacing: spacing }
        }));
    },

    setPreviewDevice: (device: 'desktop' | 'tablet' | 'mobile') => {
        set(state => ({
            ...state,
            present: { ...state.present, previewDevice: device }
        }));
    },

    addBlock: (type: string, index: number) => {
      const blockConfig = blockRegistry[type];
      if (!blockConfig) return;
      
      const newBlock: Block = {
        id: uuidv4(),
        type,
        attributes: blockConfig.defaultAttributes,
      };

      set(state => {
        const newBlocks = [...state.present.blocks];
        newBlocks.splice(index, 0, newBlock);
        const newPresent: EditorState = { ...state.present, blocks: newBlocks, selectedBlockId: newBlock.id };
        return {
          past: [...state.past, state.present],
          present: newPresent,
          future: [],
        };
      });
    },

    updateBlockAttributes: (blockId: string, attributes: Record<string, any>) => {
      set(state => {
         const newBlocks = state.present.blocks.map(block =>
          block.id === blockId ? { ...block, attributes: { ...block.attributes, ...attributes } } : block
        );
        const newPresent = { ...state.present, blocks: newBlocks };
        // This is a content change, so we create an undo state.
        // We debounce this in the component for performance, but the action itself should be undoable.
        return {
            past: [...state.past, state.present],
            present: newPresent,
            future: [],
        };
      });
    },

    removeBlock: (blockId: string) => {
      set(state => {
        const newBlocks = state.present.blocks.filter(b => b.id !== blockId);
        const newPresent: EditorState = { ...state.present, blocks: newBlocks, selectedBlockId: null };
        return {
          past: [...state.past, state.present],
          present: newPresent,
          future: [],
        };
      });
    },

    duplicateBlock: (blockId: string) => {
      set(state => {
        const blocks = state.present.blocks;
        const blockToDuplicate = blocks.find(b => b.id === blockId);
        if (!blockToDuplicate) return state;

        const originalIndex = blocks.findIndex(b => b.id === blockId);
        if (originalIndex === -1) return state;

        const newBlock = cloneBlockWithNewIds(blockToDuplicate);

        const newBlocks = [...blocks];
        newBlocks.splice(originalIndex + 1, 0, newBlock);
        
        const newPresent: EditorState = { ...state.present, blocks: newBlocks, selectedBlockId: newBlock.id };
        return {
          past: [...state.past, state.present],
          present: newPresent,
          future: [],
        };
      });
    },

    selectBlock: (blockId: string | null) => {
      set(state => ({
        ...state,
        present: { ...state.present, selectedBlockId: blockId },
      }));
    },
    
    moveBlock: (fromIndex: number, toIndex: number) => {
        set(state => {
            const newBlocks = [...state.present.blocks];
            const [movedBlock] = newBlocks.splice(fromIndex, 1);
            newBlocks.splice(toIndex, 0, movedBlock);
            const newPresent = { ...state.present, blocks: newBlocks };
            return {
                past: [...state.past, state.present],
                present: newPresent,
                future: [],
            };
        });
    },

    updatePageSettings: (settings: Partial<PageSettings>) => {
      set(state => {
        // Page settings changes do not affect the undo/redo history.
        const newPageSettings = { ...state.present.pageSettings, ...settings };
        // Handle nested robots object separately to merge correctly
        if (settings.robots) {
            newPageSettings.robots = { ...state.present.pageSettings.robots, ...settings.robots };
        }
        return {
          ...state,
          present: { ...state.present, pageSettings: newPageSettings },
        };
      });
    },

    undo: () => {
      set(state => {
        if (state.past.length === 0) return state;
        const previous = state.past[state.past.length - 1];
        const newPast = state.past.slice(0, state.past.length - 1);
        return {
          past: newPast,
          present: previous,
          future: [state.present, ...state.future],
        };
      });
    },

    redo: () => {
      set(state => {
        if (state.future.length === 0) return state;
        const next = state.future[0];
        const newFuture = state.future.slice(1);
        return {
          past: [...state.past, state.present],
          present: next,
          future: newFuture,
        };
      });
    },
  }))
);

export default useEditorStore;