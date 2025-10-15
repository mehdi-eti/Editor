import React, { useState } from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { AnimatePresence, motion, Reorder, useDragControls } from 'framer-motion';
import { AlignLeft, AlignCenter, AlignRight, GripVertical, List, ListOrdered as ListOrderedIcon, Palette, PlusCircle, Trash2, Columns, StretchHorizontal, Link as LinkIcon, ChevronDown, ChevronRight, RefreshCw } from 'lucide-react';
import Icon from '../components/ui/Icon';

// Local types for this block
interface DocumentOverviewSection {
    id: string;
    title: string;
    description: string;
    anchorId: string;
}

// Helper to generate a URL-friendly slug from a string.
const slugify = (text: string) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-');        // Replace multiple - with single -
};


// Main Edit Component (Displays a non-interactive preview of the block content)
export const DocumentOverviewBlock: React.FC<BlockEditProps> = ({ block }) => {
    const { 
        sections = [], 
        listStyle = 'none',
        columns = 1,
        spacing = 8,
        backgroundColor = 'transparent',
        textColor = '#1E293B',
        textAlign = 'left'
    } = block.attributes;

    const ListTag = listStyle === 'decimal' ? 'ol' : 'ul';
    const listStyleType = listStyle === 'none' ? 'none' : listStyle;

    return (
        <div
            className="p-4 rounded-lg"
            style={{ backgroundColor, textAlign }}
        >
            {sections.length > 0 ? (
                <ListTag
                    className="grid gap-4 m-0"
                    style={{
                        listStyleType,
                        gridTemplateColumns: `repeat(${columns}, 1fr)`,
                        gap: `${spacing}px`,
                        paddingLeft: listStyle !== 'none' ? '1.5rem' : '0'
                    }}
                >
                    {sections.map((section: DocumentOverviewSection) => (
                        <li key={section.id} className="p-2 border rounded-md bg-white/50">
                            <a href={section.anchorId} onClick={(e) => e.preventDefault()} className="no-underline" style={{ color: textColor }}>
                                <h4 className="font-semibold" style={{ color: 'inherit' }}>{section.title}</h4>
                                {section.description && <p className="text-sm opacity-80 mt-1">{section.description}</p>}
                            </a>
                        </li>
                    ))}
                </ListTag>
            ) : (
                <div className="text-center p-8 text-gray-500 bg-gray-50 rounded-md border-2 border-dashed">
                    <ListOrderedIcon size={32} className="mx-auto mb-2 text-gray-400" />
                    <h3 className="font-semibold">Document Overview</h3>
                    <p className="text-sm">Add and manage sections in the settings panel.</p>
                </div>
            )}
        </div>
    );
};


// Reorderable Item Component for managing a single section in the Settings Panel
const SectionItem: React.FC<{
    section: DocumentOverviewSection;
    onUpdate: (id: string, updates: Partial<DocumentOverviewSection>) => void;
    onRemove: (id: string) => void;
    isCollapsed: boolean;
    onToggleCollapse: (id: string) => void;
}> = ({ section, onUpdate, onRemove, isCollapsed, onToggleCollapse }) => {
    const dragControls = useDragControls();
    const liveSlugPreview = slugify(section.title);

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTitle = e.target.value;
        const updates: Partial<DocumentOverviewSection> = { title: newTitle };
        
        // Auto-update anchor if it's empty or was previously auto-generated
        const currentTitleSlug = `#${slugify(section.title)}`;
        if (!section.anchorId || section.anchorId === currentTitleSlug) {
            updates.anchorId = `#${slugify(newTitle)}`;
        }
        onUpdate(section.id, updates);
    };
    
    const handleGoToSection = (e: React.MouseEvent) => {
        e.preventDefault();
        if (!section.anchorId) return;

        const id = section.anchorId.startsWith('#')
            ? section.anchorId.substring(1)
            : section.anchorId;
        
        if (!id) return;

        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });

            // Add a class for the highlight animation and remove it after it finishes.
            const highlightClass = 'highlight-section-on-scroll';
            element.classList.remove(highlightClass);
            // A small timeout is needed to allow the browser to process the removal before adding it again.
            setTimeout(() => {
                element.classList.add(highlightClass);
            }, 10);
            setTimeout(() => {
                element.classList.remove(highlightClass);
            }, 1510); // A bit longer than the 1.5s animation
        } else {
            alert(`Anchor element with ID "${id}" was not found on this page.`);
        }
    };
    
    const handleAutoGenerateAnchor = (e: React.MouseEvent) => {
        e.preventDefault();
        const newAnchorId = `#${slugify(section.title)}`;
        if (newAnchorId !== '#') {
            onUpdate(section.id, { anchorId: newAnchorId });
        }
    };

    return (
        <Reorder.Item
            key={section.id}
            value={section}
            dragListener={false}
            dragControls={dragControls}
            className="bg-gray-50 p-3 rounded-md border"
        >
            <div className="flex items-start gap-2">
                <button
                    onPointerDown={(e) => dragControls.start(e)}
                    className="p-1 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 mt-1"
                    title="Drag to reorder section"
                >
                    <GripVertical size={18} />
                </button>
                <div className="flex-grow space-y-2">
                    <div className="flex items-center">
                        <button onClick={() => onToggleCollapse(section.id)} className="p-1 text-gray-400 hover:text-gray-600">
                           <Icon icon={isCollapsed ? ChevronRight : ChevronDown} size={16} />
                        </button>
                        <input
                            type="text"
                            value={section.title}
                            onChange={handleTitleChange}
                            className="text-sm font-semibold p-1 border rounded w-full"
                            placeholder="Section Title"
                        />
                         <button
                            onClick={() => onRemove(section.id)}
                            className="p-1 text-gray-400 hover:text-red-500 ml-2"
                            aria-label="Remove section"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                     <AnimatePresence>
                        {!isCollapsed && (
                             <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="space-y-2 overflow-hidden pl-5"
                             >
                                <textarea
                                    value={section.description}
                                    onChange={(e) => onUpdate(section.id, { description: e.target.value })}
                                    className="text-xs p-1 border rounded w-full"
                                    placeholder="Optional description..."
                                    rows={2}
                                />
                                <div>
                                    <div className="flex items-center gap-1">
                                        <input
                                            type="text"
                                            value={section.anchorId}
                                            onChange={(e) => onUpdate(section.id, { anchorId: e.target.value })}
                                            className="text-xs p-1 border rounded flex-grow font-mono"
                                            placeholder="#section-id"
                                        />
                                        <button
                                            onClick={handleAutoGenerateAnchor}
                                            className="p-1 text-gray-400 hover:text-brand-blue disabled:text-gray-300 disabled:cursor-not-allowed transition-colors"
                                            title="Auto-generate from title"
                                            aria-label="Auto-generate anchor from title"
                                            disabled={!section.title}
                                        >
                                            <RefreshCw size={16} />
                                        </button>
                                        <button
                                            onClick={handleGoToSection}
                                            className="p-1 text-gray-500 hover:text-brand-blue disabled:text-gray-300 disabled:cursor-not-allowed transition-colors"
                                            title="Go to section"
                                            aria-label="Go to section"
                                            disabled={!section.anchorId}
                                        >
                                            <LinkIcon size={16} />
                                        </button>
                                    </div>
                                     {liveSlugPreview && (
                                        <p className="text-xs text-gray-500 mt-1 pl-1">
                                            Preview: <code className="bg-gray-200 text-gray-700 font-mono text-[11px] px-1 py-0.5 rounded">#{liveSlugPreview}</code>
                                        </p>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </Reorder.Item>
    );
};


// Settings Panel Component (Manages all block attributes and section content)
export const DocumentOverviewSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const { 
        sections = [],
        listStyle = 'none',
        columns = 1,
        spacing = 8,
        backgroundColor = 'transparent',
        textColor = '#1E293B',
        textAlign = 'left'
    } = block.attributes;
    
    const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

    const toggleCollapse = (id: string) => {
        setCollapsedSections(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const updateSections = (newSections: DocumentOverviewSection[]) => {
        onChange({ sections: newSections });
    };
    
    const handleAddSection = () => {
        const newSection: DocumentOverviewSection = {
            id: uuidv4(),
            title: `New Section ${sections.length + 1}`,
            description: '',
            anchorId: `#new-section-${sections.length + 1}`,
        };
        updateSections([...sections, newSection]);
    };

    return (
        <div className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sections</label>
                 <Reorder.Group
                    axis="y"
                    values={sections}
                    onReorder={updateSections}
                    className="space-y-2"
                >
                    {sections.map((section: DocumentOverviewSection) => (
                        <SectionItem
                            key={section.id}
                            section={section}
                            onUpdate={(id, updates) => onChange({ sections: sections.map((s: DocumentOverviewSection) => (s.id === id ? { ...s, ...updates } : s)) })}
                            onRemove={(id) => onChange({ sections: sections.filter((s: DocumentOverviewSection) => s.id !== id) })}
                            isCollapsed={collapsedSections.has(section.id)}
                            onToggleCollapse={toggleCollapse}
                        />
                    ))}
                </Reorder.Group>
                <button
                    onClick={handleAddSection}
                    className="w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed rounded-md text-sm text-gray-600 hover:bg-gray-100 hover:border-gray-400 transition"
                >
                    <PlusCircle size={16} /> Add Section
                </button>
            </div>
            
            <hr />

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">List Style</label>
                <div className="flex items-center gap-2">
                    {[
                        { icon: List, value: 'none', label: 'None' },
                        { icon: List, value: 'disc', label: 'Bullets' },
                        { icon: ListOrderedIcon, value: 'decimal', label: 'Numbers' },
                    ].map(({ icon: IconComponent, value, label }) => (
                         <button
                            key={value}
                            onClick={() => onChange({ listStyle: value })}
                            className={`p-2 rounded-md transition-colors flex-1 flex items-center justify-center gap-2 ${listStyle === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                        >
                            <IconComponent size={18} />
                            <span>{label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alignment</label>
                <div className="flex items-center gap-2">
                    {[
                        { icon: AlignLeft, value: 'left' },
                        { icon: AlignCenter, value: 'center' },
                        { icon: AlignRight, value: 'right' },
                    ].map(({ icon: IconComponent, value }) => (
                         <button
                            key={value}
                            onClick={() => onChange({ textAlign: value })}
                            className={`p-2 rounded-md transition-colors flex-1 justify-center flex ${textAlign === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                        >
                            <IconComponent size={18} />
                        </button>
                    ))}
                </div>
            </div>

            <hr />

            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Columns} size={16} /> Columns
                </label>
                <input
                    type="range" min="1" max="3" value={columns}
                    onChange={(e) => onChange({ columns: parseInt(e.target.value, 10) })}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                />
                <div className="text-center text-sm text-gray-500">{columns}</div>
            </div>

             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={StretchHorizontal} size={16} /> Spacing
                </label>
                <input
                    type="range" min="0" max="32" value={spacing}
                    onChange={(e) => onChange({ spacing: parseInt(e.target.value, 10) })}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                />
                <div className="text-center text-sm text-gray-500">{spacing}px</div>
            </div>

            <hr />

            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Text Color
                    </label>
                    <input
                        type="color"
                        value={textColor}
                        onChange={(e) => onChange({ textColor: e.target.value })}
                        className="w-full h-10 p-1 border rounded-md"
                    />
                </div>
                 <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Background
                    </label>
                    <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => onChange({ backgroundColor: e.target.value })}
                        className="w-full h-10 p-1 border rounded-md"
                    />
                </div>
            </div>
        </div>
    );
};