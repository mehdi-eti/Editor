import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import { Minus, Palette } from 'lucide-react';
import Icon from '../components/ui/Icon';

export const DividerBlock: React.FC<BlockEditProps> = ({ block }) => {
    const { style, color } = block.attributes;
    const borderStyle = style || 'solid';

    return (
        <hr style={{ borderColor: color, borderTopStyle: borderStyle }} className="w-full border-t-2 my-4" />
    );
};

export const DividerSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const { style, color } = block.attributes;

    return (
        <div className="space-y-4">
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Minus} size={16} /> Style
                </label>
                <select
                    value={style}
                    onChange={(e) => onChange({ style: e.target.value })}
                    className="w-full p-2 border rounded-md bg-white"
                >
                    <option value="solid">Solid</option>
                    <option value="dashed">Dashed</option>
                    <option value="dotted">Dotted</option>
                </select>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Palette} size={16} /> Color
                </label>
                <input
                    type="color"
                    value={color}
                    onChange={(e) => onChange({ color: e.target.value })}
                    className="w-full h-10 p-1 border rounded-md"
                />
            </div>
        </div>
    )
};
