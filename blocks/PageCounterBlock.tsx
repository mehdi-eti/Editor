import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import useEditorStore from '../store/editorStore';
import { blockRegistry } from './index';
import { AlignLeft, AlignCenter, AlignRight, Palette, CaseSensitive, ListChecks } from 'lucide-react';
import FontSizeControl from '../components/sidebar/FontSizeControl';
import Icon from '../components/ui/Icon';

// --- Edit Component ---
export const PageCounterBlock: React.FC<BlockEditProps> = ({ block }) => {
    const {
        targetBlockTypes = ['all'],
        displayFormat = 'Total Blocks: {count}',
        textAlign = 'left',
        textColor = '#1E293B',
        backgroundColor = 'transparent',
        fontSize = 'default'
    } = block.attributes;

    // Subscribe to the list of all blocks from the store
    const allBlocks = useEditorStore(state => state.present.blocks);

    // Calculate the count based on the block's attributes and the global state
    const count = React.useMemo(() => {
        // We should not count the counter block itself
        const countableBlocks = allBlocks.filter(b => b.type !== 'custom/page-counter');
        
        if (targetBlockTypes.includes('all')) {
            return countableBlocks.length;
        }
        return countableBlocks.filter(b => targetBlockTypes.includes(b.type)).length;
    }, [allBlocks, targetBlockTypes]);

    const displayText = displayFormat.replace('{count}', count.toString());

    const getFontSizeStyle = (): React.CSSProperties => {
        if (!fontSize || fontSize === 'default') return {};
        const sizeMap: Record<string, string> = { small: '0.8em', large: '1.25em' };
        return { fontSize: sizeMap[fontSize] || fontSize };
    };

    const dynamicStyles: React.CSSProperties = {
        textAlign: textAlign || 'left',
        color: textColor,
        backgroundColor: backgroundColor,
        ...getFontSizeStyle(),
    };

    return (
        <div style={dynamicStyles} className="p-4 rounded-lg">
            <p className="m-0 font-semibold">{displayText}</p>
        </div>
    );
};

// --- Settings Component ---
export const PageCounterSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        targetBlockTypes = ['all'],
        displayFormat,
        textAlign,
        textColor,
        backgroundColor,
        fontSize
    } = block.attributes;

    const availableBlocks = Object.values(blockRegistry)
      // Exclude the counter block itself from the list of options
      .filter(b => b.type !== 'custom/page-counter')
      .sort((a, b) => a.name.localeCompare(b.name));

    const handleTargetChange = (type: string) => {
        if (type === 'all') {
            onChange({ targetBlockTypes: ['all'] });
            return;
        }

        const currentTargets = targetBlockTypes.includes('all') ? [] : [...targetBlockTypes];
        const newTargets = currentTargets.includes(type)
            ? currentTargets.filter(t => t !== type)
            : [...currentTargets, type];
        
        // If the new list is empty, default back to 'all'
        onChange({ targetBlockTypes: newTargets.length > 0 ? newTargets : ['all'] });
    };

    const isAll = targetBlockTypes.includes('all');

    return (
        <div className="space-y-4">
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                    <Icon icon={ListChecks} size={16} /> Blocks to Count
                </label>
                <div className="space-y-2 max-h-60 overflow-y-auto p-2 border rounded-md bg-gray-50">
                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            id="count-all"
                            checked={isAll}
                            onChange={() => handleTargetChange('all')}
                            className="h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-blue"
                        />
                        <label htmlFor="count-all" className="ml-2 block text-sm text-gray-900 font-medium">
                            All Blocks
                        </label>
                    </div>
                    <hr className="my-2"/>
                    {availableBlocks.map(blockConfig => (
                        <div key={blockConfig.type} className="flex items-center">
                            <input
                                type="checkbox"
                                id={`count-${blockConfig.type}`}
                                checked={!isAll && targetBlockTypes.includes(blockConfig.type)}
                                disabled={isAll}
                                onChange={() => handleTargetChange(blockConfig.type)}
                                className="h-4 w-4 rounded border-gray-300 text-brand-blue focus:ring-brand-blue disabled:opacity-50"
                            />
                            <label htmlFor={`count-${blockConfig.type}`} className={`ml-2 block text-sm text-gray-700 ${isAll ? 'opacity-50' : ''}`}>
                                {blockConfig.name}
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            <hr />

            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={CaseSensitive} size={16} /> Display Format
                </label>
                <input
                    type="text"
                    value={displayFormat}
                    onChange={(e) => onChange({ displayFormat: e.target.value })}
                    className="w-full p-2 border rounded-md"
                    placeholder="e.g., Total: {count}"
                />
                <p className="text-xs text-gray-500 mt-1">Use {'{count}'} as a placeholder for the number.</p>
            </div>

            <hr />
            
            <FontSizeControl
                value={fontSize || 'default'}
                onChange={(newSize) => onChange({ fontSize: newSize })}
            />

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
                            className={`p-2 rounded-md transition-colors flex-1 flex justify-center ${textAlign === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                        >
                            <IconComponent size={18} />
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Text Color
                    </label>
                    <input type="color" value={textColor} onChange={(e) => onChange({ textColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
                <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Background
                    </label>
                    <input type="color" value={backgroundColor} onChange={(e) => onChange({ backgroundColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
            </div>

        </div>
    );
};