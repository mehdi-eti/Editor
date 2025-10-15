import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import ContentEditable from 'react-contenteditable';
import { List, ListOrdered } from 'lucide-react';
import Icon from '../components/ui/Icon';

export const ListBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const { ordered, values = [''] } = block.attributes;
    const Tag = ordered ? 'ol' : 'ul';

    const handleItemChange = (index: number, newValue: string) => {
        const newValues = [...values];
        newValues[index] = newValue;
        onChange({ values: newValues });
    };
    
    // A simplified key handler to add/remove list items
    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, index: number) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const newValues = [...values];
            newValues.splice(index + 1, 0, ''); // Add new empty item
            onChange({ values: newValues });
            // Ideally, we would focus the new item, but that's complex without direct DOM manipulation.
        } else if (e.key === 'Backspace' && values[index] === '' && values.length > 1) {
            e.preventDefault();
            const newValues = values.filter((_: any, i: number) => i !== index);
            onChange({ values: newValues });
            // Ideally, we would focus the previous item.
        }
    };

    return (
        <Tag className={`pl-8 ${ordered ? 'list-decimal' : 'list-disc'}`}>
            {(values || []).map((value: string, index: number) => (
                <li key={index}>
                    <ContentEditable
                        html={value}
                        onChange={(e) => handleItemChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        className="outline-none focus:outline-none"
                        data-placeholder="List item"
                    />
                </li>
            ))}
        </Tag>
    );
};

export const ListSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const { ordered } = block.attributes;
    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">List Type</label>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onChange({ ordered: false })}
                        className={`p-2 rounded-md transition-colors flex-1 flex justify-center ${!ordered ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                    >
                        <Icon icon={List} size={18} />
                    </button>
                    <button
                        onClick={() => onChange({ ordered: true })}
                        className={`p-2 rounded-md transition-colors flex-1 flex justify-center ${ordered ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                    >
                        <Icon icon={ListOrdered} size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};
