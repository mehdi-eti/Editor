import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import ContentEditable from 'react-contenteditable';
import { AlignLeft, AlignCenter, AlignRight, Heading, Type, MousePointerClick, Link, Palette } from 'lucide-react';
import Icon from '../components/ui/Icon';

export const CtaBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        heading,
        text,
        buttonText,
        buttonUrl,
        backgroundColor,
        textColor,
        textAlign
    } = block.attributes;

    const handleAttributeChange = (key: string) => (e: any) => {
        if (block.attributes[key] !== e.target.value) {
            onChange({ [key]: e.target.value });
        }
    };

    return (
        <div
            style={{ backgroundColor: backgroundColor, color: textColor, textAlign: textAlign || 'center' }}
            className="p-8 rounded-lg"
        >
            <ContentEditable
                tagName="h2"
                html={heading || ''}
                onChange={handleAttributeChange('heading')}
                className="text-3xl font-bold mb-2 outline-none min-h-[1em]"
                data-placeholder="Call to Action Heading"
            />
            <ContentEditable
                tagName="p"
                html={text || ''}
                onChange={handleAttributeChange('text')}
                className="mb-6 opacity-90 outline-none min-h-[1em]"
                data-placeholder="Describe your call to action..."
            />
            <a href={buttonUrl} onClick={(e) => e.preventDefault()} className="inline-block px-6 py-3 bg-white text-blue-700 font-semibold rounded-md shadow-md no-underline">
                <ContentEditable
                    tagName="span"
                    html={buttonText || ''}
                    onChange={handleAttributeChange('buttonText')}
                    className="outline-none"
                    data-placeholder="Button Text"
                />
            </a>
        </div>
    );
};

export const CtaSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const { heading, text, buttonText, buttonUrl, backgroundColor, textColor, textAlign } = block.attributes;
    return (
        <div className="space-y-4">
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Heading} size={16} /> Heading
                </label>
                <input
                    type="text"
                    value={heading}
                    onChange={(e) => onChange({ heading: e.target.value })}
                    className="w-full p-2 border rounded-md"
                />
            </div>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Type} size={16} /> Text
                </label>
                <textarea
                    value={text}
                    onChange={(e) => onChange({ text: e.target.value })}
                    className="w-full p-2 border rounded-md"
                    rows={3}
                />
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={MousePointerClick} size={16} /> Button Text
                </label>
                <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => onChange({ buttonText: e.target.value })}
                    className="w-full p-2 border rounded-md"
                />
            </div>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Link} size={16} /> Button URL
                </label>
                <input
                    type="text"
                    value={buttonUrl}
                    onChange={(e) => onChange({ buttonUrl: e.target.value })}
                    className="w-full p-2 border rounded-md"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alignment</label>
                <div className="flex items-center gap-2">
                {([
                    { icon: AlignLeft, value: 'left' },
                    { icon: AlignCenter, value: 'center' },
                    { icon: AlignRight, value: 'right' },
                ] as const).map(({ icon: Icon, value }) => (
                    <button
                    key={value}
                    onClick={() => onChange({ textAlign: value })}
                    className={`p-2 rounded-md transition-colors ${textAlign === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                    >
                    <Icon size={18} />
                    </button>
                ))}
                </div>
            </div>
            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Background Color
                    </label>
                    <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => onChange({ backgroundColor: e.target.value })}
                        className="w-full h-10 p-1 border rounded-md"
                    />
                </div>
                <div className="flex-1">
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
            </div>
        </div>
    );
};