import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Block, BlockEditProps, BlockSettingsProps } from '../types';
import BlockWrapper from '../components/editor/BlockWrapper';
import { blockRegistry } from './index';
import { GripVertical, PlusCircle, Trash2, ChevronDown, ChevronsUpDown, CheckSquare } from 'lucide-react';
import Icon from '../components/ui/Icon';
import ContentEditable from 'react-contenteditable';
import { AnimatePresence, motion, Reorder, useDragControls } from 'framer-motion';
import ToggleControl from '../components/ui/ToggleControl';

// Local types
export interface AccordionItem {
    id: string;
    title: string;
    innerBlocks: Block[];
}

// --- Edit Component ---
export const AccordionBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const { items = [], allowMultipleOpen = false, openFirstByDefault = true } = block.attributes;
    
    // State to manage which accordion items are open
    const [openItems, setOpenItems] = useState<Set<string>>(() => {
        const initialOpen = new Set<string>();
        if (openFirstByDefault && items.length > 0) {
            initialOpen.add(items[0].id);
        }
        return initialOpen;
    });

    const toggleItem = (itemId: string) => {
        setOpenItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(itemId)) {
                newSet.delete(itemId);
            } else {
                if (!allowMultipleOpen) {
                    newSet.clear();
                }
                newSet.add(itemId);
            }
            return newSet;
        });
    };

    // --- Inner Block Handlers ---
    const updateItem = (itemId: string, updates: Partial<AccordionItem>) => {
        const newItems = items.map((item: AccordionItem) =>
            item.id === itemId ? { ...item, ...updates } : item
        );
        onChange({ items: newItems });
    };

    const handleTitleChange = (itemId: string, newTitle: string) => {
        updateItem(itemId, { title: newTitle });
    };

    const handleAddInnerBlock = (itemId: string, blockType: string) => {
        const config = blockRegistry[blockType];
        const newBlock: Block = {
            id: uuidv4(),
            type: blockType,
            attributes: config.defaultAttributes,
        };
        
        const currentItem = items.find((item: AccordionItem) => item.id === itemId);
        if (currentItem) {
            const newInnerBlocks = [...(currentItem.innerBlocks || []), newBlock];
            updateItem(itemId, { innerBlocks: newInnerBlocks });
        }
    };
    
    const handleRemoveInnerBlock = (itemId: string, blockId: string) => {
        const currentItem = items.find((item: AccordionItem) => item.id === itemId);
        if (currentItem) {
            const newInnerBlocks = (currentItem.innerBlocks || []).filter((b: Block) => b.id !== blockId);
            updateItem(itemId, { innerBlocks: newInnerBlocks });
        }
    };

    const handleDuplicateInnerBlock = (itemId: string, blockId: string) => {
        const currentItem = items.find((item: AccordionItem) => item.id === itemId);
        if (currentItem) {
            const currentInnerBlocks = currentItem.innerBlocks || [];
            const newInnerBlocks = [...currentInnerBlocks];
            const blockIndex = newInnerBlocks.findIndex((b: Block) => b.id === blockId);
            if (blockIndex !== -1) {
                const newBlock = { ...newInnerBlocks[blockIndex], id: uuidv4() };
                newInnerBlocks.splice(blockIndex + 1, 0, newBlock);
            }
            updateItem(itemId, { innerBlocks: newInnerBlocks });
        }
    };


    return (
        <div className="wp-block-accordion space-y-2">
            {items.map((item: AccordionItem, index: number) => {
                const isOpen = openItems.has(item.id);
                return (
                    <div key={item.id} className="border rounded-md overflow-hidden transition-all bg-white shadow-sm">
                        <button
                            onClick={() => toggleItem(item.id)}
                            className="w-full flex items-center justify-between p-4 text-left font-semibold text-brand-dark bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-blue"
                            aria-expanded={isOpen}
                        >
                            <ContentEditable
                                tagName="span"
                                html={item.title}
                                onChange={(e) => handleTitleChange(item.id, e.target.value)}
                                className="flex-grow outline-none focus:outline-none"
                                onClick={(e) => e.stopPropagation()} // Prevent toggle when editing title
                            />
                            <Icon icon={ChevronDown} size={20} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence initial={false}>
                            {isOpen && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1, transition: { height: { duration: 0.3 }, opacity: { duration: 0.2, delay: 0.1 } } }}
                                    exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.3 }, opacity: { duration: 0.2 } } }}
                                    className="overflow-hidden"
                                >
                                    <div className="p-4 space-y-4 border-t">
                                        {(item.innerBlocks || []).map((innerBlock: Block) => (
                                            <BlockWrapper
                                                key={innerBlock.id}
                                                block={innerBlock}
                                                onRemove={() => handleRemoveInnerBlock(item.id, innerBlock.id)}
                                                onDuplicate={() => handleDuplicateInnerBlock(item.id, innerBlock.id)}
                                            />
                                        ))}
                                        <button
                                            onClick={() => handleAddInnerBlock(item.id, 'core/paragraph')}
                                            className="w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed rounded-md text-sm text-gray-500 hover:bg-gray-100 hover:border-gray-400 transition"
                                        >
                                            <PlusCircle size={16} /> Add Block
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
};

// --- Reorderable Item for Settings ---
const AccordionItemSetting: React.FC<{
    item: AccordionItem;
    onUpdate: (id: string, newTitle: string) => void;
    onRemove: (id: string) => void;
}> = ({ item, onUpdate, onRemove }) => {
    const dragControls = useDragControls();
    return (
        <Reorder.Item
            key={item.id}
            value={item}
            dragListener={false}
            dragControls={dragControls}
            className="bg-gray-50 p-2 rounded-md border flex items-center gap-2"
        >
             <button
                onPointerDown={(e) => dragControls.start(e)}
                className="p-1 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
                title="Drag to reorder"
            >
                <GripVertical size={18} />
            </button>
            <input
                type="text"
                value={item.title}
                onChange={(e) => onUpdate(item.id, e.target.value)}
                className="text-sm p-1 border rounded w-full"
                placeholder="Item Title"
            />
            <button
                onClick={() => onRemove(item.id)}
                className="p-1 text-gray-400 hover:text-red-500"
                aria-label="Remove item"
            >
                <Trash2 size={16} />
            </button>
        </Reorder.Item>
    );
};


// --- Settings Component ---
export const AccordionSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const { items = [], allowMultipleOpen = false, openFirstByDefault = true } = block.attributes;

    const updateItems = (newItems: AccordionItem[]) => {
        onChange({ items: newItems });
    };

    const handleAddItem = () => {
        const newItem: AccordionItem = {
            id: uuidv4(),
            title: `New Item ${items.length + 1}`,
            innerBlocks: [
                {
                    id: uuidv4(),
                    type: 'core/paragraph',
                    attributes: blockRegistry['core/paragraph'].defaultAttributes,
                }
            ]
        };
        updateItems([...items, newItem]);
    };

    const handleRemoveItem = (itemId: string) => {
        updateItems(items.filter((item: AccordionItem) => item.id !== itemId));
    };

    const handleUpdateItemTitle = (itemId: string, newTitle: string) => {
        updateItems(items.map((item: AccordionItem) =>
            item.id === itemId ? { ...item, title: newTitle } : item
        ));
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Accordion Items</label>
                <Reorder.Group
                    axis="y"
                    values={items}
                    onReorder={updateItems}
                    className="space-y-2"
                >
                    {items.map((item: AccordionItem) => (
                        <AccordionItemSetting
                            key={item.id}
                            item={item}
                            onUpdate={handleUpdateItemTitle}
                            onRemove={handleRemoveItem}
                        />
                    ))}
                </Reorder.Group>
                <button
                    onClick={handleAddItem}
                    className="w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed rounded-md text-sm text-gray-600 hover:bg-gray-100 hover:border-gray-400 transition"
                >
                    <PlusCircle size={16} /> Add Item
                </button>
            </div>
            <hr />
            <ToggleControl
                id="open-first"
                label="Open first item by default"
                checked={openFirstByDefault}
                onChange={checked => onChange({ openFirstByDefault: checked })}
                icon={ChevronsUpDown}
            />
            <ToggleControl
                id="multiple-open"
                label="Allow multiple items open"
                checked={allowMultipleOpen}
                onChange={checked => onChange({ allowMultipleOpen: checked })}
                icon={CheckSquare}
            />
        </div>
    );
};
