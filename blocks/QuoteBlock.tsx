import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import ContentEditable from 'react-contenteditable';
import { AlignLeft, AlignCenter, AlignRight, Palette, Pilcrow, Type, CaseUpper, Code, Frame, MoveVertical, CornerDownLeft } from 'lucide-react';
import { blockRegistry } from './index';
import Icon from '../components/ui/Icon';
import FontSizeControl from '../components/sidebar/FontSizeControl';
import ToggleControl from '../components/ui/ToggleControl';

export const QuoteBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        quoteText, citation, styleVariant, textAlign, textColor, backgroundColor, borderColor,
        borderWidth, fontSize, citationColor, citationFontSize, citationTextAlign,
        padding, margin, textTransform, anchor, className
    } = block.attributes;

    const blockConfig = blockRegistry[block.type];
    const styleInfo = blockConfig.styles?.find(s => s.name === styleVariant);
    const styleClassName = styleInfo ? styleInfo.className : '';

    const handleContentChange = (key: 'quoteText' | 'citation') => (e: any) => {
        if (block.attributes[key] !== e.target.value) {
            onChange({ [key]: e.target.value });
        }
    };

    const getFontSizeStyle = (sizeAttr: string | undefined): React.CSSProperties => {
        if (!sizeAttr || sizeAttr === 'default') return {};
        const sizeMap: Record<string, string> = { small: '0.875em', large: '1.25em' };
        return { fontSize: sizeMap[sizeAttr] || sizeAttr };
    };

    const blockStyles: React.CSSProperties = {
        textAlign: textAlign || 'left',
        backgroundColor: backgroundColor,
        padding: `${padding}px`,
        margin: `${margin}px`,
    };

    if (styleVariant === 'Default') {
        blockStyles.borderLeftWidth = `${borderWidth}px`;
        blockStyles.borderLeftStyle = 'solid';
        blockStyles.borderColor = borderColor;
    }

    const quoteStyles: React.CSSProperties = {
        color: textColor,
        textTransform: textTransform === 'none' ? undefined : textTransform,
        ...getFontSizeStyle(fontSize),
    };

    const citationStyles: React.CSSProperties = {
        color: citationColor,
        textAlign: citationTextAlign || 'left',
        ...getFontSizeStyle(citationFontSize),
    };

    return (
        <blockquote
            id={anchor || undefined}
            style={blockStyles}
            className={`wp-block-quote m-0 transition-colors ${styleClassName} ${className || ''}`.trim()}
        >
            <ContentEditable
                tagName="p"
                html={quoteText || ''}
                onChange={handleContentChange('quoteText')}
                style={quoteStyles}
                className="outline-none focus:outline-none min-h-[1em] mb-2"
                data-placeholder="Write quote..."
            />
            {block.attributes.hasOwnProperty('citation') && (
                 <ContentEditable
                    tagName="cite"
                    html={citation || ''}
                    onChange={handleContentChange('citation')}
                    style={citationStyles}
                    className="block mt-4 outline-none focus:outline-none min-h-[1em] not-italic text-sm"
                    data-placeholder="Author or source"
                />
            )}
        </blockquote>
    );
};

export const QuoteSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        styleVariant, textAlign, textColor, backgroundColor, borderColor, borderWidth,
        fontSize, citationColor, citationFontSize, citationTextAlign,
        padding, margin, textTransform, anchor, className
    } = block.attributes;

    const showCitation = block.attributes.hasOwnProperty('citation');

    const toggleCitation = (checked: boolean) => {
        if (checked) {
            onChange({ citation: '' }); // Add it back as an empty string
        } else {
            // Create a new object without the citation property and related properties
            const { citation, citationColor, citationFontSize, citationTextAlign, ...rest } = block.attributes;
            onChange(rest);
        }
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alignment</label>
                <div className="flex items-center gap-2">
                {([ { icon: AlignLeft, value: 'left' }, { icon: AlignCenter, value: 'center' }, { icon: AlignRight, value: 'right' }, ] as const).map(({ icon: IconComponent, value }) => (
                    <button key={value} onClick={() => onChange({ textAlign: value })} className={`p-2 rounded-md transition-colors ${textAlign === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}>
                        <IconComponent size={18} />
                    </button>
                ))}
                </div>
            </div>
            
            <hr />
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Quote</h3>
            <FontSizeControl value={fontSize || 'default'} onChange={(newSize) => onChange({ fontSize: newSize })} />
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Palette} size={14} /> Text Color</label>
                    <input type="color" value={textColor || '#1E293B'} onChange={(e) => onChange({ textColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={CaseUpper} size={14} /> Transform</label>
                    <select value={textTransform || 'none'} onChange={(e) => onChange({ textTransform: e.target.value })} className="w-full p-2 border rounded-md bg-white text-sm">
                        <option value="none">None</option>
                        <option value="uppercase">UPPERCASE</option>
                        <option value="lowercase">lowercase</option>
                        <option value="capitalize">Capitalize</option>
                    </select>
                </div>
            </div>
            
            <hr />
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Citation</h3>
            <ToggleControl id="show-citation" label="Show Citation" checked={showCitation} onChange={toggleCitation} icon={Type} />
            {showCitation && (
                <div className="space-y-4 p-3 border rounded-md bg-gray-50/50">
                    <FontSizeControl value={citationFontSize || 'default'} onChange={(newSize) => onChange({ citationFontSize: newSize })} />
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Palette} size={14} /> Color</label>
                             <input type="color" value={citationColor || '#64748B'} onChange={(e) => onChange({ citationColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Alignment</label>
                            <div className="flex items-center gap-1 bg-white p-1 rounded-md border">
                                {[ { icon: AlignLeft, value: 'left' }, { icon: AlignCenter, value: 'center' }, { icon: AlignRight, value: 'right' }, ].map(({ icon: IconComponent, value }) => (
                                    <button key={value} onClick={() => onChange({ citationTextAlign: value })} className={`p-1 rounded-sm flex-1 flex justify-center ${citationTextAlign === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}>
                                        <IconComponent size={16} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            <hr />
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Design</h3>
            <div>
                 <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Palette} size={16} /> Background Color</label>
                 <input type="color" value={backgroundColor || '#FFFFFF'} onChange={(e) => onChange({ backgroundColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
            </div>
            {styleVariant === 'Default' && (
                <div className="p-3 border rounded-md space-y-3 bg-gray-50/50">
                    <h4 className="flex items-center gap-2 text-sm font-medium text-gray-700"><Icon icon={Frame} size={16} /> Border</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Palette} size={14} /> Color</label>
                            <input type="color" value={borderColor || '#E5E7EB'} onChange={(e) => onChange({ borderColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                        </div>
                        <div>
                             <label className="block text-xs font-medium text-gray-700 mb-1">Width</label>
                             <input type="range" min="0" max="12" value={borderWidth} onChange={e => onChange({ borderWidth: parseInt(e.target.value, 10) })} className="w-full"/>
                        </div>
                    </div>
                </div>
            )}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={MoveVertical} size={16} /> Margin</label>
                    <input type="range" min="0" max="64" value={margin} onChange={e => onChange({ margin: parseInt(e.target.value, 10) })} className="w-full"/>
                </div>
                 <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={CornerDownLeft} size={16} /> Padding</label>
                    <input type="range" min="0" max="64" value={padding} onChange={e => onChange({ padding: parseInt(e.target.value, 10) })} className="w-full"/>
                </div>
            </div>

            <hr/>
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Advanced</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Pilcrow} size={16} /> HTML Anchor</label>
                <input type="text" value={anchor || ''} onChange={(e) => onChange({ anchor: e.target.value })} className="w-full p-2 border rounded-md" placeholder="e.g., inspiring-quote"/>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Code} size={16} /> Additional CSS Class(es)</label>
                <input type="text" value={className || ''} onChange={(e) => onChange({ className: e.target.value })} className="w-full p-2 border rounded-md" placeholder="my-custom-class"/>
            </div>
        </div>
    );
};