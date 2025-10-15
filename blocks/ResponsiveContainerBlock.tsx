


import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Block, BlockEditProps, BlockSettingsProps } from '../types';
import BlockWrapper from '../components/editor/BlockWrapper';
import { blockRegistry } from './index';
import {
  AlignCenter, AlignHorizontalJustifyEnd, AlignHorizontalJustifyStart, AlignVerticalJustifyEnd, AlignVerticalJustifyStart, ArrowRightLeft,
  Baseline, Columns, Container, CornerDownLeft, Grid, Layout, Palette, PlusCircle, Rows, Smartphone, StretchHorizontal, WrapText
} from 'lucide-react';
import Icon from '../components/ui/Icon';
import ToggleControl from '../components/ui/ToggleControl';

// --- Edit Component ---
export const ResponsiveContainerBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        innerBlocks = [],
        layoutType = 'flex',
        stackBreakpoint = 'md',
        // Flex
        flexDirection = 'row',
        justifyContent = 'flex-start',
        alignItems = 'stretch',
        flexWrap = 'nowrap',
        gap = 16,
        // Grid
        gridColumns = 3,
        // Style
        backgroundColor = 'transparent',
        padding = 16,
    } = block.attributes;

    const updateInnerBlocks = (newInnerBlocks: Block[]) => {
        onChange({ innerBlocks: newInnerBlocks });
    };

    const handleAddInnerBlock = (blockType: string) => {
        const config = blockRegistry[blockType];
        const newBlock: Block = {
            id: uuidv4(),
            type: blockType,
            attributes: config.defaultAttributes,
        };
        const newInnerBlocks = [...(innerBlocks || []), newBlock];
        updateInnerBlocks(newInnerBlocks);
    };

    const handleRemoveInnerBlock = (blockId: string) => {
        const newInnerBlocks = (innerBlocks || []).filter((b: Block) => b.id !== blockId);
        updateInnerBlocks(newInnerBlocks);
    };

    const handleDuplicateInnerBlock = (blockId: string) => {
        const currentInnerBlocks = innerBlocks || [];
        const newInnerBlocks = [...currentInnerBlocks];
        const blockIndex = newInnerBlocks.findIndex((b: Block) => b.id === blockId);
        if (blockIndex !== -1) {
            const newBlock = { ...newInnerBlocks[blockIndex], id: uuidv4() };
            newInnerBlocks.splice(blockIndex + 1, 0, newBlock);
        }
        updateInnerBlocks(newInnerBlocks);
    };

    // --- Build dynamic classes and styles ---
    const containerStyle: React.CSSProperties = {
        backgroundColor,
        padding: `${padding}px`,
        gap: `${gap}px`,
    };

    let containerClasses = ['wp-block-responsive-container', 'rounded-lg', 'w-full'];

    if (layoutType === 'flex') {
        containerClasses.push('flex');
        if (stackBreakpoint === 'never') {
            containerClasses.push(flexDirection === 'row' ? 'flex-row' : 'flex-col');
        } else {
            const responsivePrefix = stackBreakpoint; // 'md' or 'lg'
            containerClasses.push(flexDirection === 'row' ? `flex-col ${responsivePrefix}:flex-row` : 'flex-col');
        }
        
        // Tailwind classes for flex properties
        const justifyMap: Record<string, string> = { 'flex-start': 'justify-start', 'center': 'justify-center', 'flex-end': 'justify-end', 'space-between': 'justify-between' };
        const alignMap: Record<string, string> = { 'flex-start': 'items-start', 'center': 'items-center', 'flex-end': 'items-end', 'stretch': 'items-stretch', 'baseline': 'items-baseline' };
        containerClasses.push(justifyMap[justifyContent] || 'justify-start');
        containerClasses.push(alignMap[alignItems] || 'items-stretch');
        containerClasses.push(flexWrap === 'wrap' ? 'flex-wrap' : 'flex-nowrap');
    } else { // Grid layout
        containerClasses.push('grid');
         if (stackBreakpoint === 'never') {
            containerClasses.push(`grid-cols-${gridColumns}`);
        } else {
            const responsivePrefix = stackBreakpoint;
            containerClasses.push(`grid-cols-1 ${responsivePrefix}:grid-cols-${gridColumns}`);
        }
    }

    return (
        <div
            style={containerStyle}
            className={containerClasses.join(' ')}
        >
            {(innerBlocks || []).map((innerBlock: Block) => (
                <BlockWrapper
                    key={innerBlock.id}
                    block={innerBlock}
                    onRemove={() => handleRemoveInnerBlock(innerBlock.id)}
                    onDuplicate={() => handleDuplicateInnerBlock(innerBlock.id)}
                />
            ))}
            <button
                onClick={() => handleAddInnerBlock('core/paragraph')}
                className="w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed rounded-md text-sm text-gray-500 hover:bg-gray-100 hover:border-gray-400 transition"
                aria-label="Add block to container"
            >
                <PlusCircle size={16} /> Add Block
            </button>
        </div>
    );
};


// --- Settings Component ---
export const ResponsiveContainerSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        layoutType, stackBreakpoint, flexDirection, justifyContent,
        alignItems, flexWrap, gap, gridColumns, backgroundColor, padding
    } = block.attributes;
    
    const FLEX_JUSTIFY_OPTIONS = [
        { value: 'flex-start', label: 'Start', icon: AlignHorizontalJustifyStart },
        { value: 'center', label: 'Center', icon: AlignCenter },
        { value: 'flex-end', label: 'End', icon: AlignHorizontalJustifyEnd },
        { value: 'space-between', label: 'Space Between', icon: ArrowRightLeft },
    ];
    
    const FLEX_ALIGN_OPTIONS = [
        { value: 'flex-start', label: 'Start', icon: AlignVerticalJustifyStart },
        { value: 'center', label: 'Center', icon: AlignCenter },
        { value: 'flex-end', label: 'End', icon: AlignVerticalJustifyEnd },
        { value: 'stretch', label: 'Stretch', icon: StretchHorizontal },
        { value: 'baseline', label: 'Baseline', icon: Baseline },
    ];

    const BREAKPOINT_OPTIONS = [
        { value: 'never', label: 'Never' },
        { value: 'md', label: 'Tablet' },
        { value: 'lg', label: 'Desktop' },
    ];

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Layout Type</label>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                    <button onClick={() => onChange({ layoutType: 'flex' })} className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${layoutType === 'flex' ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}>
                        <Layout size={16} /> Flex
                    </button>
                    <button onClick={() => onChange({ layoutType: 'grid' })} className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${layoutType === 'grid' ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}>
                        <Grid size={16} /> Grid
                    </button>
                </div>
            </div>

            {layoutType === 'flex' && (
                <div className="space-y-4 p-3 border rounded-md bg-gray-50/50">
                    <h3 className="text-xs font-semibold uppercase text-gray-500">Flexbox Controls</h3>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Direction</label>
                        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                            <button onClick={() => onChange({ flexDirection: 'row' })} className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${flexDirection === 'row' ? 'bg-white shadow-sm text-brand-blue' : 'hover:bg-gray-200'}`}>
                                <Rows size={16} /> Horizontal
                            </button>
                            <button onClick={() => onChange({ flexDirection: 'column' })} className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${flexDirection === 'column' ? 'bg-white shadow-sm text-brand-blue' : 'hover:bg-gray-200'}`}>
                                <Columns size={16} /> Vertical
                            </button>
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Justification</label>
                        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                            {FLEX_JUSTIFY_OPTIONS.map(({value, icon: IconComponent, label}) => (
                                <button key={value} title={label} onClick={() => onChange({ justifyContent: value })} className={`flex-1 p-2 rounded-md flex justify-center ${justifyContent === value ? 'bg-white shadow-sm text-brand-blue' : 'hover:bg-gray-200'}`}>
                                    <IconComponent size={18} />
                                </button>
                            ))}
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Alignment</label>
                         <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                            {FLEX_ALIGN_OPTIONS.map(({value, icon: IconComponent, label}) => (
                                <button key={value} title={label} onClick={() => onChange({ alignItems: value })} className={`flex-1 p-2 rounded-md flex justify-center ${alignItems === value ? 'bg-white shadow-sm text-brand-blue' : 'hover:bg-gray-200'}`}>
                                    <IconComponent size={18} />
                                </button>
                            ))}
                        </div>
                    </div>
                    <ToggleControl id="flex-wrap" label="Wrap to multiple lines" checked={flexWrap === 'wrap'} onChange={checked => onChange({ flexWrap: checked ? 'wrap' : 'nowrap' })} icon={WrapText} />
                </div>
            )}

            {layoutType === 'grid' && (
                 <div className="space-y-4 p-3 border rounded-md bg-gray-50/50">
                     <h3 className="text-xs font-semibold uppercase text-gray-500">Grid Controls</h3>
                    <div>
                        <label htmlFor="grid-cols" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                            <Icon icon={Grid} size={16} /> Columns
                        </label>
                        <input id="grid-cols" type="range" min="1" max="6" value={gridColumns} onChange={(e) => onChange({ gridColumns: parseInt(e.target.value, 10) })} className="w-full"/>
                        <div className="text-center text-sm text-gray-500">{gridColumns}</div>
                    </div>
                 </div>
            )}
            
            <hr />

            <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-2">Responsive</h3>
                 <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                         <Icon icon={Smartphone} size={16} /> Stacking Breakpoint
                    </label>
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                        {BREAKPOINT_OPTIONS.map(({ value, label }) => (
                            <button
                                key={value}
                                onClick={() => onChange({ stackBreakpoint: value })}
                                className={`flex-1 p-2 rounded-md text-sm ${stackBreakpoint === value ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Select the breakpoint to switch from a stacked (mobile) layout to your configured layout.</p>
                </div>
            </div>

            <hr />

            <div>
                <h3 className="text-sm font-semibold text-gray-800 mb-2">Design</h3>
                 <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Background Color
                    </label>
                    <input type="color" value={backgroundColor} onChange={(e) => onChange({ backgroundColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
                 <div className="mt-4">
                    <label htmlFor="container-padding" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={CornerDownLeft} size={16} /> Padding
                    </label>
                    <input id="container-padding" type="range" min="0" max="64" value={padding} onChange={(e) => onChange({ padding: parseInt(e.target.value, 10) })} className="w-full"/>
                     <div className="text-center text-sm text-gray-500">{padding}px</div>
                </div>
                 <div className="mt-4">
                    <label htmlFor="container-gap" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={StretchHorizontal} size={16} /> Gap
                    </label>
                    <input id="container-gap" type="range" min="0" max="64" value={gap} onChange={(e) => onChange({ gap: parseInt(e.target.value, 10) })} className="w-full"/>
                    <div className="text-center text-sm text-gray-500">{gap}px</div>
                </div>
            </div>
        </div>
    );
};