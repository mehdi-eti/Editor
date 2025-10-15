
import React, { useState } from 'react';
import useEditorStore from '../../store/editorStore';
import { blockRegistry } from '../../blocks';
import { Block } from '../../types';
import { GripVertical, Trash2, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BlockWrapperProps {
  block: Block;
  onRemove?: (blockId: string) => void;
  onDuplicate?: (blockId: string) => void;
}

const BlockWrapper: React.FC<BlockWrapperProps> = ({ block, onRemove, onDuplicate }) => {
  const selectedBlockId = useEditorStore((state) => state.present.selectedBlockId);
  const selectBlock = useEditorStore((state) => state.selectBlock);
  const storeRemoveBlock = useEditorStore((state) => state.removeBlock);
  const storeDuplicateBlock = useEditorStore((state) => state.duplicateBlock);
  const updateBlockAttributes = useEditorStore((state) => state.updateBlockAttributes);
  
  const [isHovered, setIsHovered] = useState(false);
  const isSelected = block.id === selectedBlockId;
  const showControls = isSelected || isHovered;

  const blockConfig = blockRegistry[block.type];

  if (!blockConfig) {
    return (
      <div className="p-4 bg-red-100 text-red-700 border border-red-300 rounded-md">
        Unknown block type: {block.type}
      </div>
    );
  }

  const BlockEditComponent = blockConfig.edit;

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onRemove) {
         selectBlock(block.id);
    }
  };
  
  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRemove) {
        onRemove(block.id);
    } else {
        storeRemoveBlock(block.id);
    }
  }

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDuplicate) {
        onDuplicate(block.id);
    } else {
        storeDuplicateBlock(block.id);
    }
  };

  return (
    <motion.div
      id={block.id}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      onClick={handleSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative group transition-shadow duration-200 rounded-lg ${isSelected && !onRemove ? 'ring-2 ring-brand-blue ring-offset-2 shadow-md' : 'hover:shadow-md'}`}
    >
      <BlockEditComponent
        block={block}
        onChange={(newAttributes) => updateBlockAttributes(block.id, newAttributes)}
      />

       {/* Block Controls Toolbar */}
       <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, x: 10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.9 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute top-2 right-2 flex items-center bg-white rounded-full shadow-lg border border-gray-200 z-10"
            onClick={(e) => e.stopPropagation()} // Prevent block deselection
          >
            {/* Drag Handle - only for top-level blocks */}
            {!onRemove && (
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 cursor-grab active:cursor-grabbing text-gray-500 hover:bg-gray-100 hover:text-brand-dark rounded-l-full"
                title="Drag to reorder"
                aria-label="Drag to reorder block"
              >
                <GripVertical size={16} />
              </motion.div>
            )}

            {/* Separator if drag handle is present */}
            {!onRemove && <div className="w-px h-5 bg-gray-200"></div>}

            <button
              onClick={handleDuplicate}
              className={`p-2 text-gray-500 hover:bg-gray-100 hover:text-blue-600 focus:relative focus:z-10 focus:outline-none focus:ring-2 focus:ring-brand-blue ${onRemove ? 'rounded-l-full' : ''}`}
              title="Duplicate block"
              aria-label="Duplicate block">
              <Copy size={16} />
            </button>
            <div className="w-px h-5 bg-gray-200"></div>
            <button
              onClick={handleRemove}
              className="p-2 text-gray-500 hover:bg-gray-100 hover:text-red-600 rounded-r-full focus:relative focus:z-10 focus:outline-none focus:ring-2 focus:ring-brand-blue"
              title="Remove block"
              aria-label="Remove block">
                <Trash2 size={16} />
            </button>
          </motion.div>
        )}
       </AnimatePresence>
    </motion.div>
  );
};

export default BlockWrapper;
