import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import ContentEditable from 'react-contenteditable';
import { Link, Type, Image as ImageIcon, AlertTriangle, Pilcrow, Code, AlignLeft, AlignCenter, AlignRight, Maximize, Frame, Radius, Layers, MoveVertical, CornerDownLeft, ExternalLink, CaseSensitive, Palette } from 'lucide-react';
import { blockRegistry } from './index';
import Icon from '../components/ui/Icon';
import ToggleControl from '../components/ui/ToggleControl';

const SHADOW_CLASSES: Record<string, string> = {
    none: '', sm: 'shadow-sm', md: 'shadow-md', lg: 'shadow-lg', xl: 'shadow-xl',
};
const SIZE_PRESET_WIDTHS: Record<string, string> = {
    thumbnail: '150px', medium: '300px', large: '1024px', full: '100%',
};

export const ImageBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        imageUrl, altText, caption, hasCaption, linkUrl, linkTarget,
        alignment, sizePreset, width, height,
        borderColor, borderWidth, borderRadius, boxShadow,
        margin, padding, style, anchor, className
    } = block.attributes;

    const blockConfig = blockRegistry[block.type];
    const styleClassName = blockConfig.styles?.find(s => s.name === style)?.className || '';

    if (!imageUrl) {
        return (
            <div className="bg-gray-200 aspect-video w-full flex flex-col items-center justify-center text-gray-500 rounded-md p-4 text-center">
                <ImageIcon size={48} className="mb-2" />
                <span>Add an image URL in the settings panel to get started.</span>
            </div>
        );
    }

    const alignmentClasses: Record<string, string> = {
        left: 'mr-auto', center: 'mx-auto', right: 'ml-auto',
    };

    const figureStyles: React.CSSProperties = {
        margin: `${margin}px`,
        padding: `${padding}px`,
        borderColor: borderColor,
        borderWidth: `${borderWidth}px`,
        borderStyle: borderWidth > 0 ? 'solid' : 'none',
        borderRadius: `${borderRadius}px`,
        width: sizePreset !== 'custom' ? SIZE_PRESET_WIDTHS[sizePreset] : (width ? `${width}px` : 'auto'),
        maxWidth: '100%',
    };
    
    const imgStyles: React.CSSProperties = {
        width: width ? `${width}px` : '100%',
        height: height ? `${height}px` : 'auto',
        borderRadius: `${borderRadius}px`, // Match figure's radius
    };

    const isRoundedStyle = style === 'Rounded';
    if(isRoundedStyle) {
        imgStyles.objectFit = 'cover';
    }


    const ImageComponent = (
      <img
        src={imageUrl}
        alt={altText}
        className={`max-w-full h-auto block transition-all ${isRoundedStyle ? 'w-full h-full' : ''}`}
        style={imgStyles}
      />
    );

    return (
        <figure
            id={anchor || undefined}
            style={figureStyles}
            className={`wp-block-image transition-all ${styleClassName} ${SHADOW_CLASSES[boxShadow] || ''} ${alignmentClasses[alignment] || ''} ${className || ''}`.trim()}
        >
            {linkUrl ? (
                <a href={linkUrl} target={linkTarget} rel={linkTarget === '_blank' ? 'noopener noreferrer' : undefined}>
                    {ImageComponent}
                </a>
            ) : (
                ImageComponent
            )}
            {hasCaption && (
                <figcaption className="text-center text-sm text-gray-600 mt-2">
                    <ContentEditable
                        tagName="div"
                        html={caption || ''}
                        onChange={(e) => {
                            if (block.attributes.caption !== e.target.value) {
                                onChange({ caption: e.target.value });
                            }
                        }}
                        className="outline-none focus:outline-none min-h-[1em]"
                        data-placeholder="Write caption..."
                    />
                </figcaption>
            )}
        </figure>
    );
};

export const ImageSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        imageUrl, altText, hasCaption, linkUrl, linkTarget,
        alignment, sizePreset, width, height,
        borderColor, borderWidth, borderRadius, boxShadow,
        margin, padding, anchor, className
    } = block.attributes;
    
    const isAltMissing = !altText || altText.trim() === '';

    const handleSizePresetChange = (preset: string) => {
        onChange({ sizePreset: preset, width: '', height: '' }); // Clear custom dimensions
    };

    return (
        <div className="space-y-4">
            {/* --- Image Settings --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Image Settings</h3>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Link} size={16} /> Image URL
                </label>
                <input type="text" value={imageUrl || ''} onChange={(e) => onChange({ imageUrl: e.target.value })} className="w-full p-2 border rounded-md" placeholder="https://..." />
            </div>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Type} size={16} /> Alt Text
                </label>
                <textarea value={altText || ''} onChange={(e) => onChange({ altText: e.target.value })} className={`w-full p-2 border rounded-md transition-colors ${isAltMissing ? 'border-amber-400 focus:ring-amber-300' : 'border-gray-300'}`} placeholder="Describe the image..." rows={3} />
                {isAltMissing && (
                    <div className="flex items-center gap-2 text-xs text-amber-700 mt-2 p-2 bg-amber-100 border-l-4 border-amber-500 rounded-r-md">
                        <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
                        <span>Alt text is crucial for SEO & accessibility.</span>
                    </div>
                )}
            </div>
            <div className="p-3 border rounded-md bg-gray-50/50 space-y-3">
                <h4 className="text-sm font-medium text-gray-800">Link</h4>
                <input type="text" value={linkUrl || ''} onChange={(e) => onChange({ linkUrl: e.target.value })} className="w-full p-2 border rounded-md" placeholder="https://example.com" />
                <ToggleControl id="link-target" label="Open in new tab" checked={linkTarget === '_blank'} onChange={c => onChange({ linkTarget: c ? '_blank' : '_self' })} icon={ExternalLink} />
            </div>
             <ToggleControl id="has-caption" label="Show Caption" checked={hasCaption} onChange={c => onChange({ hasCaption: c })} icon={CaseSensitive} />

            <hr />

            {/* --- Design --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Design</h3>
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
                 <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md mb-2">
                    {['thumbnail', 'medium', 'large', 'full'].map(preset => (
                        <button key={preset} onClick={() => handleSizePresetChange(preset)} className={`flex-1 p-1.5 rounded text-xs capitalize ${sizePreset === preset ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}>{preset}</button>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex-1">
                        <label className="text-xs text-gray-500">Width</label>
                        <input type="number" value={width || ''} onChange={(e) => onChange({ width: e.target.value, sizePreset: 'custom' })} className="w-full p-2 border rounded-md" placeholder="Auto" />
                    </div>
                     <div className="flex-1">
                        <label className="text-xs text-gray-500">Height</label>
                        <input type="number" value={height || ''} onChange={(e) => onChange({ height: e.target.value, sizePreset: 'custom' })} className="w-full p-2 border rounded-md" placeholder="Auto" />
                    </div>
                </div>
            </div>

             <div className="p-3 border rounded-md space-y-3 bg-gray-50/50">
                <h4 className="flex items-center gap-2 text-sm font-medium text-gray-700"><Icon icon={Frame} size={16} /> Border & Shadow</h4>
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Palette} size={14} /> Border Color</label>
                    <input type="color" value={borderColor} onChange={e => onChange({ borderColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className="text-xs text-gray-500">Width</label>
                        <input type="range" min="0" max="12" value={borderWidth} onChange={e => onChange({ borderWidth: parseInt(e.target.value, 10) })} className="w-full"/>
                    </div>
                     <div>
                        <label className="text-xs text-gray-500">Radius</label>
                        <input type="range" min="0" max="32" value={borderRadius} onChange={e => onChange({ borderRadius: parseInt(e.target.value, 10) })} className="w-full"/>
                    </div>
                </div>
                 <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Layers} size={14} /> Shadow</label>
                    <select value={boxShadow} onChange={e => onChange({ boxShadow: e.target.value })} className="w-full p-2 border rounded-md bg-white text-sm"><option value="none">None</option><option value="sm">Small</option><option value="md">Medium</option><option value="lg">Large</option></select>
                </div>
            </div>

             <div className="p-3 border rounded-md space-y-3 bg-gray-50/50">
                <h4 className="flex items-center gap-2 text-sm font-medium text-gray-700"><Icon icon={MoveVertical} size={16} /> Spacing</h4>
                <div className="grid grid-cols-2 gap-2">
                     <div>
                        <label className="text-xs text-gray-500">Margin</label>
                        <input type="range" min="0" max="64" value={margin} onChange={e => onChange({ margin: parseInt(e.target.value, 10) })} className="w-full"/>
                    </div>
                    <div>
                        <label className="text-xs text-gray-500">Padding</label>
                        <input type="range" min="0" max="64" value={padding} onChange={e => onChange({ padding: parseInt(e.target.value, 10) })} className="w-full"/>
                    </div>
                </div>
            </div>
            
            <hr/>
            {/* --- Advanced Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Advanced</h3>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Pilcrow} size={16} /> HTML Anchor</label>
                <input type="text" value={anchor || ''} onChange={(e) => onChange({ anchor: e.target.value })} className="w-full p-2 border rounded-md" placeholder="e.g., featured-image"/>
            </div>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Code} size={16} /> Additional CSS Class(es)</label>
                <input type="text" value={className || ''} onChange={(e) => onChange({ className: e.target.value })} className="w-full p-2 border rounded-md" placeholder="my-custom-class"/>
            </div>
        </div>
    );
};
