import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import ContentEditable from 'react-contenteditable';
import { AlignLeft, AlignCenter, AlignRight, Type, Link, ExternalLink, Pilcrow, Code, Palette, Frame, Radius, StretchHorizontal, CornerDownLeft } from 'lucide-react';
import Icon from '../components/ui/Icon';
import ToggleControl from '../components/ui/ToggleControl';
import FontSizeControl from '../components/sidebar/FontSizeControl';

export const ButtonBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        text, url, target, rel, alignment, styleVariant,
        backgroundColor, textColor, borderColor, borderWidth, borderRadius,
        fontSize, padding, anchor, className
    } = block.attributes;

    const alignmentClasses: Record<string, string> = {
        left: 'justify-start', center: 'justify-center', right: 'justify-end',
    };

    const getFontSizeStyle = (): React.CSSProperties => {
        if (!fontSize || fontSize === 'default') return {};
        const sizeMap: Record<string, string> = { small: '14px', large: '18px' };
        return { fontSize: sizeMap[fontSize] || fontSize };
    };

    const buttonStyle: React.CSSProperties = {
        padding: `${padding}px ${padding * 1.5}px`,
        borderRadius: `${borderRadius}px`,
        ...getFontSizeStyle(),
    };

    switch (styleVariant) {
        case 'Filled':
            buttonStyle.backgroundColor = backgroundColor;
            buttonStyle.color = textColor;
            buttonStyle.border = 'none';
            break;
        case 'Outline':
            buttonStyle.backgroundColor = 'transparent';
            buttonStyle.color = borderColor;
            buttonStyle.border = `${borderWidth}px solid ${borderColor}`;
            break;
        case 'Text':
            buttonStyle.backgroundColor = 'transparent';
            buttonStyle.color = backgroundColor; // Use background color as text color for 'Text' style
            buttonStyle.border = 'none';
            break;
    }

    const effectiveRel = [
        target === '_blank' ? 'noopener' : '',
        target === '_blank' ? 'noreferrer' : '',
        rel || '',
    ].filter(Boolean).join(' ');

    return (
        <div id={anchor || undefined} className={`flex ${alignmentClasses[alignment] || 'justify-start'} ${className || ''}`}>
            <a
                href={url}
                target={target}
                rel={effectiveRel}
                style={buttonStyle}
                className="inline-block font-semibold no-underline transition-transform hover:scale-105"
                onClick={(e) => e.preventDefault()} // Prevent navigation in editor
            >
                <ContentEditable
                    tagName="span"
                    html={text}
                    onChange={(e) => {
                        if (block.attributes.text !== e.target.value) {
                            onChange({ text: e.target.value });
                        }
                    }}
                    className="outline-none"
                    data-placeholder="Button Text"
                />
            </a>
        </div>
    );
};

export const ButtonSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        text, url, target, rel, alignment, styleVariant,
        backgroundColor, textColor, borderColor, borderWidth, borderRadius,
        fontSize, padding, anchor, className
    } = block.attributes;
    
    return (
        <div className="space-y-4">
            {/* --- Main Settings --- */}
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Type} size={16} /> Text
                </label>
                <input type="text" value={text} onChange={(e) => onChange({ text: e.target.value })} className="w-full p-2 border rounded-md" />
            </div>
            <div className="p-3 border rounded-md bg-gray-50/50 space-y-3">
                <h4 className="text-sm font-medium text-gray-800">Link</h4>
                <input type="text" value={url} onChange={(e) => onChange({ url: e.target.value })} className="w-full p-2 border rounded-md" placeholder="https://example.com" />
                <ToggleControl id="link-target" label="Open in new tab" checked={target === '_blank'} onChange={c => onChange({ target: c ? '_blank' : '_self' })} icon={ExternalLink} />
                <div>
                    <label className="text-xs text-gray-500">Rel Attribute</label>
                    <input type="text" value={rel} onChange={(e) => onChange({ rel: e.target.value })} className="w-full p-2 border rounded-md text-sm" placeholder="e.g., nofollow" />
                </div>
            </div>

            <hr />

            {/* --- Design Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Design</h3>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Style</label>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                    {['Filled', 'Outline', 'Text'].map(variant => (
                        <button key={variant} onClick={() => onChange({ styleVariant: variant })} className={`flex-1 p-1.5 rounded text-xs capitalize ${styleVariant === variant ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}>{variant}</button>
                    ))}
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Palette} size={14} /> Background</label>
                    <input type="color" value={backgroundColor} onChange={e => onChange({ backgroundColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Palette} size={14} /> Text</label>
                    <input type="color" value={textColor} onChange={e => onChange({ textColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
            </div>
            
            <div className="p-3 border rounded-md space-y-3 bg-gray-50/50">
                <h4 className="flex items-center gap-2 text-sm font-medium text-gray-700"><Icon icon={Frame} size={16} /> Border</h4>
                <div className="grid grid-cols-2 gap-2">
                     <div>
                        <label className="text-xs text-gray-500 mb-1 block">Width</label>
                        <input type="range" min="0" max="8" value={borderWidth} onChange={e => onChange({ borderWidth: parseInt(e.target.value, 10) })} className="w-full"/>
                    </div>
                     <div>
                        <label className="text-xs text-gray-500 mb-1 block">Radius</label>
                        <input type="range" min="0" max="32" value={borderRadius} onChange={e => onChange({ borderRadius: parseInt(e.target.value, 10) })} className="w-full"/>
                    </div>
                </div>
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Palette} size={14} /> Color</label>
                    <input type="color" value={borderColor} onChange={e => onChange({ borderColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alignment</label>
                <div className="flex items-center gap-2">
                    {[{ icon: AlignLeft, value: 'left' }, { icon: AlignCenter, value: 'center' }, { icon: AlignRight, value: 'right' }].map(({ icon: IconComponent, value }) => (
                         <button key={value} onClick={() => onChange({ alignment: value })} className={`p-2 rounded-md flex-1 flex justify-center ${alignment === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}>
                            <IconComponent size={18} />
                        </button>
                    ))}
                </div>
            </div>

             <div>
                <label htmlFor="button-padding" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={CornerDownLeft} size={16} /> Padding</label>
                <input id="button-padding" type="range" min="0" max="32" value={padding} onChange={(e) => onChange({ padding: parseInt(e.target.value, 10) })} className="w-full"/>
                <div className="text-center text-sm text-gray-500">{padding}px</div>
            </div>

            <hr/>

            {/* --- Typography Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Typography</h3>
            <FontSizeControl value={fontSize || 'default'} onChange={newSize => onChange({ fontSize: newSize })} />
            
            <hr/>

            {/* --- Advanced Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Advanced</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Pilcrow} size={16} /> HTML Anchor</label>
                <input type="text" value={anchor || ''} onChange={(e) => onChange({ anchor: e.target.value })} className="w-full p-2 border rounded-md" placeholder="e.g., call-to-action"/>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Code} size={16} /> Additional CSS Class(es)</label>
                <input type="text" value={className || ''} onChange={(e) => onChange({ className: e.target.value })} className="w-full p-2 border rounded-md" placeholder="my-custom-class"/>
            </div>
        </div>
    );
};
