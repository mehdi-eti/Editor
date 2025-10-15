import React, { useState, useEffect, useRef, useCallback } from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import ContentEditable from 'react-contenteditable';
import { AlignLeft, AlignCenter, AlignRight, AlignJustify, Palette, Pilcrow, Type, ChevronsUpDown, MoveVertical, CaseUpper, Code, AtSign } from 'lucide-react';
import { blockRegistry } from './index';
import FontSizeControl from '../components/sidebar/FontSizeControl';
import Icon from '../components/ui/Icon';
import ToggleControl from '../components/ui/ToggleControl';

export const ParagraphBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
  const {
    content, textAlign, color, style, fontSize, dropCap, anchor,
    backgroundColor, lineHeight, textTransform, margin, padding, className
  } = block.attributes;

  const [localContent, setLocalContent] = useState(content);
  const timeoutRef = useRef<number | null>(null);

  // Sync local state if prop changes from undo/redo
  useEffect(() => {
    if (content !== localContent) {
      setLocalContent(content);
    }
  }, [content]);

  // Debounce onChange calls for better performance on fast typing
  const debouncedOnChange = useCallback((newAttributes: Record<string, any>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      onChange(newAttributes);
    }, 400);
  }, [onChange]);

  const handleContentChange = (e: any) => {
    const newContent = e.target.value;
    setLocalContent(newContent);
    debouncedOnChange({ content: newContent });
  };

  const blockConfig = blockRegistry[block.type];
  const styleClassName = blockConfig.styles?.find(s => s.name === style)?.className || '';
  
  const finalClassName = [
    'wp-block-paragraph',
    'outline-none focus:outline-none w-full min-h-[1em]',
    styleClassName,
    dropCap ? 'has-drop-cap' : '',
    className || ''
  ].join(' ').trim();

  const getFontSizeStyle = (): React.CSSProperties => {
      if (!fontSize || fontSize === 'default') return {};
      const sizeMap: Record<string, string> = {
          small: '14px',
          large: '18px',
      };
      return { fontSize: sizeMap[fontSize] || fontSize };
  };
  
  const dynamicStyles: React.CSSProperties = {
      textAlign: textAlign || 'left',
      color: color || '#374151',
      backgroundColor: backgroundColor === 'transparent' ? undefined : backgroundColor,
      lineHeight: lineHeight,
      textTransform: textTransform === 'none' ? undefined : textTransform,
      margin: margin ? `${margin}px` : undefined,
      padding: padding ? `${padding}px` : undefined,
      ...getFontSizeStyle(),
  };

  return (
    <ContentEditable
      html={localContent || ''}
      tagName="p"
      id={anchor || undefined}
      onChange={handleContentChange}
      style={dynamicStyles}
      className={finalClassName}
      data-placeholder="Start writing or type / to choose a block"
    />
  );
};

export const ParagraphSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        textAlign, color, fontSize, dropCap, anchor, backgroundColor,
        lineHeight, textTransform, margin, padding, className
    } = block.attributes;

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alignment</label>
                <div className="flex items-center gap-2">
                {([
                    { icon: AlignLeft, value: 'left' },
                    { icon: AlignCenter, value: 'center' },
                    { icon: AlignRight, value: 'right' },
                    { icon: AlignJustify, value: 'justify' },
                ] as const).map(({ icon: IconComponent, value }) => (
                    <button
                    key={value}
                    onClick={() => onChange({ textAlign: value })}
                    className={`p-2 rounded-md transition-colors ${textAlign === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                    >
                    <IconComponent size={18} />
                    </button>
                ))}
                </div>
            </div>

            <hr />

            {/* --- Typography Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Typography</h3>
            <FontSizeControl
                value={fontSize || 'default'}
                onChange={(newSize) => onChange({ fontSize: newSize })}
            />
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={ChevronsUpDown} size={16} /> Line Height
                </label>
                <div className="flex items-center gap-2">
                    <input type="range" min="1" max="3" step="0.1" value={lineHeight || 1.6} onChange={(e) => onChange({ lineHeight: parseFloat(e.target.value) })} className="w-full"/>
                    <span className="text-sm text-brand-gray w-10 text-right font-mono">{lineHeight || 1.6}</span>
                </div>
            </div>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={CaseUpper} size={16} /> Text Transform
                </label>
                <select value={textTransform || 'none'} onChange={(e) => onChange({ textTransform: e.target.value })} className="w-full p-2 border rounded-md bg-white">
                    <option value="none">None</option>
                    <option value="uppercase">UPPERCASE</option>
                    <option value="lowercase">lowercase</option>
                    <option value="capitalize">Capitalize</option>
                </select>
            </div>
            <ToggleControl
                id="drop-cap"
                label="Drop Cap"
                checked={dropCap || false}
                onChange={(checked) => onChange({ dropCap: checked })}
                icon={Type}
            />
            
            <hr />

            {/* --- Color Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Color</h3>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Text
                    </label>
                    <input type="color" value={color || '#374151'} onChange={(e) => onChange({ color: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
                 <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Background
                    </label>
                    <input type="color" value={backgroundColor || '#ffffff'} onChange={(e) => onChange({ backgroundColor: e.target.value })} className="w-full h-10 p-1 border rounded-md"/>
                </div>
            </div>

            <hr />

            {/* --- Spacing Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Spacing</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    Margin
                </label>
                <div className="flex items-center gap-2">
                    <input type="range" min="0" max="100" value={margin || 0} onChange={(e) => onChange({ margin: parseInt(e.target.value, 10) })} className="w-full"/>
                    <span className="text-sm text-brand-gray w-12 text-right font-mono">{margin || 0}px</span>
                </div>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    Padding
                </label>
                <div className="flex items-center gap-2">
                    <input type="range" min="0" max="100" value={padding || 0} onChange={(e) => onChange({ padding: parseInt(e.target.value, 10) })} className="w-full"/>
                    <span className="text-sm text-brand-gray w-12 text-right font-mono">{padding || 0}px</span>
                </div>
            </div>

             <hr />

            {/* --- Advanced Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Advanced</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Pilcrow} size={16} /> HTML Anchor
                </label>
                <input type="text" value={anchor || ''} onChange={(e) => onChange({ anchor: e.target.value })} className="w-full p-2 border rounded-md" placeholder="e.g., introduction"/>
                <p className="text-xs text-gray-500 mt-1">Create a unique ID for this block for direct linking.</p>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Code} size={16} /> Additional CSS Class(es)
                </label>
                <input type="text" value={className || ''} onChange={(e) => onChange({ className: e.target.value })} className="w-full p-2 border rounded-md" placeholder="my-custom-class"/>
            </div>
        </div>
    );
};


export default ParagraphBlock;