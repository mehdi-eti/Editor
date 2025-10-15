import React, { useState } from 'react';
import { blockRegistry } from '../../blocks';
import useEditorStore from '../../store/editorStore';
import Icon from '../ui/Icon';
import { Block, BlockConfig } from '../../types';
import { Search, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

// Component for the hover preview popup
const BlockPreviewPopup: React.FC<{ blockConfig: BlockConfig }> = ({ blockConfig }) => {
    const BlockEditComponent = blockConfig.edit;
    const previewBlock: Block = {
        id: `preview-popup-${blockConfig.type}`,
        type: blockConfig.type,
        attributes: blockConfig.defaultAttributes,
    };

    return (
        <div className="bg-white rounded-lg shadow-xl border border-gray-200 w-72 pointer-events-none">
            {/* Preview Area */}
            <div className="p-4 bg-gray-50 flex items-center justify-center overflow-hidden rounded-t-lg">
                <div className="w-full transform scale-90 origin-center">
                    <BlockEditComponent block={previewBlock} onChange={() => {}} />
                </div>
            </div>

            {/* Label Area */}
            <div className="p-3 border-t border-gray-200">
                <div className="flex items-center gap-2">
                    <Icon icon={blockConfig.icon} size={18} className="text-brand-gray flex-shrink-0" />
                    <span className="text-sm font-medium text-brand-dark">{blockConfig.name}</span>
                </div>
            </div>
        </div>
    );
};

const BlockLibrary: React.FC = () => {
    const addBlock = useEditorStore((state) => state.addBlock);
    const blocks = useEditorStore((state) => state.present.blocks);

    const [searchTerm, setSearchTerm] = useState('');
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
        new Set(['Text', 'Media', 'Layout']) // Start with common categories open
    );
    const [hoveredBlock, setHoveredBlock] = useState<{ config: BlockConfig; rect: DOMRect } | null>(null);

    const handleAddBlock = (type: string) => {
        addBlock(type, blocks.length);
    };

    const toggleCategory = (category: string) => {
        setExpandedCategories(prev => {
            const newSet = new Set(prev);
            if (newSet.has(category)) {
                newSet.delete(category);
            } else {
                newSet.add(category);
            }
            return newSet;
        });
    };

    const handleBlockHover = (e: React.MouseEvent<HTMLButtonElement>, config: BlockConfig) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setHoveredBlock({ config, rect });
    };

    const categorizedBlocks = React.useMemo(() => {
        const categories: Record<string, BlockConfig[]> = {};
        const lowerCaseSearchTerm = searchTerm.toLowerCase();

        for (const block of Object.values(blockRegistry)) {
            if (block.name.toLowerCase().includes(lowerCaseSearchTerm)) {
                if (!categories[block.category]) {
                    categories[block.category] = [];
                }
                categories[block.category].push(block);
            }
        }
        return Object.entries(categories).sort(([a], [b]) => a.localeCompare(b));
    }, [searchTerm]);

    const popupStyle: React.CSSProperties = hoveredBlock ? {
        position: 'fixed',
        top: hoveredBlock.rect.top,
        left: hoveredBlock.rect.right + 8, // 8px to the right of the button
        zIndex: 50,
    } : {};
    
    return (
        <div className="p-2 h-full flex flex-col">
            <h2 className="text-lg font-semibold text-brand-dark mb-4 px-2">Blocks</h2>
            <div className="relative mb-4 px-2">
                <Icon icon={Search} size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                    type="text"
                    placeholder="Search for blocks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-2 pl-10 border rounded-md bg-gray-50 focus:ring-brand-blue focus:border-brand-blue"
                />
            </div>

            <div className="flex-grow overflow-y-auto pr-1">
                {categorizedBlocks.length > 0 ? (
                    categorizedBlocks.map(([category, blockConfigs]) => (
                        <div key={category} className="mb-2">
                            <button
                                onClick={() => toggleCategory(category)}
                                className="w-full flex items-center justify-between p-2 rounded-md hover:bg-gray-100 text-left"
                                aria-expanded={expandedCategories.has(category)}
                            >
                                <span className="font-semibold text-sm text-brand-dark">{category}</span>
                                <Icon icon={ChevronDown} size={16} className={`transform transition-transform ${expandedCategories.has(category) ? 'rotate-180' : ''}`} />
                            </button>
                            <AnimatePresence>
                                {expandedCategories.has(category) && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="grid grid-cols-2 gap-2 p-2">
                                            {blockConfigs.map((config) => (
                                                <button
                                                    key={config.type}
                                                    onClick={() => handleAddBlock(config.type)}
                                                    onMouseEnter={(e) => handleBlockHover(e, config)}
                                                    onMouseLeave={() => setHoveredBlock(null)}
                                                    className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 text-left transition-colors"
                                                >
                                                    <Icon icon={config.icon} size={18} className="text-brand-gray flex-shrink-0" />
                                                    <span className="text-sm text-brand-dark truncate">{config.name}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))
                ) : (
                    <p className="text-center text-sm text-gray-500 p-4">No blocks found.</p>
                )}
            </div>

            <AnimatePresence>
                {hoveredBlock && (
                    <motion.div
                        initial={{ opacity: 0, x: 10, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        style={popupStyle}
                    >
                        <BlockPreviewPopup blockConfig={hoveredBlock.config} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BlockLibrary;