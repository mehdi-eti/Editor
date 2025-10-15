import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import { StretchVertical } from 'lucide-react';
import Icon from '../components/ui/Icon';

export const SpacerBlock: React.FC<BlockEditProps> = ({ block }) => {
    const { height } = block.attributes;

    return (
        <div
            style={{ height: `${height}px` }}
            className="w-full transition-all group-hover:bg-blue-50"
        >
             <div className="h-full w-full bg-gray-100/50 rounded-md border-2 border-dashed border-gray-300 flex items-center justify-center">
                 <span className="text-gray-400 text-sm font-mono">{height}px</span>
             </div>
        </div>
    );
};

export const SpacerSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const { height } = block.attributes;

    return (
        <div className="space-y-4">
            <div>
                <label htmlFor="spacer-height" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={StretchVertical} size={16} /> Height
                </label>
                <div className="flex items-center gap-2">
                    <input
                        id="spacer-height"
                        type="range"
                        min="8"
                        max="200"
                        value={height}
                        onChange={(e) => onChange({ height: parseInt(e.target.value, 10) })}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                    />
                    <span className="text-sm text-brand-gray w-12 text-right font-mono">{height}px</span>
                </div>
            </div>
        </div>
    );
};

export default SpacerBlock;