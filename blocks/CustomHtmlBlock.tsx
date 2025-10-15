import React, { useState } from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import { Code, Eye, Pilcrow, Frame, Palette, CornerDownLeft, MoveVertical, Radius, StretchHorizontal, ChevronsUpDown } from 'lucide-react';
import Icon from '../components/ui/Icon';

export const CustomHtmlBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        htmlContent = '',
        editorHeight = 200,
        backgroundColor = 'transparent',
        padding = 16,
        margin = 0,
        borderColor = 'transparent',
        borderWidth = 0,
        borderRadius = 0,
        anchor,
        className,
    } = block.attributes;

    const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

    const containerStyle: React.CSSProperties = {
        backgroundColor,
        padding: `${padding}px`,
        margin: `${margin}px`,
        borderColor,
        borderWidth: `${borderWidth}px`,
        borderStyle: 'solid',
        borderRadius: `${borderRadius}px`,
    };

    const contentHeightStyle: React.CSSProperties = {
        minHeight: `${editorHeight}px`,
        height: `${editorHeight}px`,
    };

    return (
        <div id={anchor || undefined} style={containerStyle} className={`wp-block-custom-html rounded-md transition-colors ${className || ''}`.trim()}>
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-t-md border-b">
                <button
                    onClick={() => setViewMode('edit')}
                    className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${viewMode === 'edit' ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}
                >
                    <Icon icon={Code} size={16} /> Edit
                </button>
                <button
                    onClick={() => setViewMode('preview')}
                    className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${viewMode === 'preview' ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}
                >
                    <Icon icon={Eye} size={16} /> Preview
                </button>
            </div>
            {viewMode === 'edit' ? (
                <textarea
                    value={htmlContent}
                    onChange={(e) => onChange({ htmlContent: e.target.value })}
                    style={contentHeightStyle}
                    className="w-full p-2 font-mono text-xs bg-white focus:ring-brand-blue focus:border-brand-blue outline-none"
                    placeholder="<p>Your HTML here</p>"
                />
            ) : (
                <iframe
                    srcDoc={htmlContent}
                    sandbox="" // Sandboxed to prevent script execution
                    title="HTML Preview"
                    style={contentHeightStyle}
                    className="w-full border-0 bg-white"
                />
            )}
        </div>
    );
};

export const CustomHtmlSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        editorHeight, backgroundColor, padding, margin,
        borderColor, borderWidth, borderRadius, anchor, className
    } = block.attributes;

    return (
        <div className="space-y-4">
            {/* --- Editor Settings --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Editor Settings</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={ChevronsUpDown} size={16} /> Editor Height
                </label>
                <div className="flex items-center gap-2">
                    <input
                        type="range"
                        min="100"
                        max="800"
                        step="10"
                        value={editorHeight}
                        onChange={(e) => onChange({ editorHeight: parseInt(e.target.value, 10) })}
                        className="w-full"
                    />
                    <span className="text-sm text-brand-gray w-12 text-right font-mono">{editorHeight}px</span>
                </div>
            </div>

            <hr />

            {/* --- Design --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Design</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Palette} size={16} /> Background Color</label>
                <input type="color" value={backgroundColor} onChange={(e) => onChange({ backgroundColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
            </div>
            
            <div className="p-3 border rounded-md space-y-3 bg-gray-50/50">
                <h4 className="flex items-center gap-2 text-sm font-medium text-gray-700"><Icon icon={Frame} size={16} /> Border</h4>
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1"><Icon icon={Palette} size={14} /> Color</label>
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

            <hr />

            {/* --- Advanced --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Advanced</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Pilcrow} size={16} /> HTML Anchor</label>
                <input type="text" value={anchor || ''} onChange={(e) => onChange({ anchor: e.target.value })} className="w-full p-2 border rounded-md" placeholder="e.g., my-html-widget"/>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Code} size={16} /> Additional CSS Class(es)</label>
                <input type="text" value={className || ''} onChange={(e) => onChange({ className: e.target.value })} className="w-full p-2 border rounded-md" placeholder="my-custom-class"/>
            </div>
        </div>
    );
};