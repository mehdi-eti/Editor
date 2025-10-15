import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import { Plus, Trash2, Columns, StretchHorizontal, Palette, Image as ImageIcon } from 'lucide-react';
import Icon from '../components/ui/Icon';

interface GalleryImage {
    src: string;
    alt: string;
}

export const GalleryBlock: React.FC<BlockEditProps> = ({ block }) => {
    const { images, columns, spacing, backgroundColor } = block.attributes;
    return (
        <div
            className="grid p-4 rounded-md transition-colors"
            style={{
                gridTemplateColumns: `repeat(${columns}, 1fr)`,
                gap: `${spacing}px`,
                backgroundColor: backgroundColor || 'transparent',
            }}
        >
            {(images || []).map((img: GalleryImage, index: number) => (
                <img key={index} src={img.src} alt={img.alt} className="w-full h-full object-cover rounded-md" />
            ))}
        </div>
    );
};

export const GallerySettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const { images, columns, spacing, backgroundColor } = block.attributes;

    const handleImageChange = (index: number, field: 'src' | 'alt', value: string) => {
        const newImages = [...images];
        newImages[index] = { ...newImages[index], [field]: value };
        onChange({ images: newImages });
    };

    const addImage = () => {
        const newImages = [...images, { src: 'https://picsum.photos/400/400', alt: 'New placeholder' }];
        onChange({ images: newImages });
    }

    const removeImage = (index: number) => {
        const newImages = images.filter((_: any, i: number) => i !== index);
        onChange({ images: newImages });
    };

    return (
        <div className="space-y-4">
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Columns} size={16} /> Columns
                </label>
                <input
                    type="range"
                    min="1"
                    max="6"
                    value={columns}
                    onChange={(e) => onChange({ columns: parseInt(e.target.value) })}
                    className="w-full"
                />
                <div className="text-center text-sm text-gray-500">{columns}</div>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={StretchHorizontal} size={16} /> Spacing (px)
                </label>
                <input
                    type="range"
                    min="0"
                    max="32"
                    value={spacing}
                    onChange={(e) => onChange({ spacing: parseInt(e.target.value) })}
                    className="w-full"
                />
                 <div className="text-center text-sm text-gray-500">{spacing}px</div>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Palette} size={16} /> Background Color
                </label>
                <input
                    type="color"
                    value={backgroundColor || '#FFFFFF'}
                    onChange={(e) => onChange({ backgroundColor: e.target.value })}
                    className="w-full h-10 p-1 border rounded-md"
                />
            </div>
            <hr />
            <div className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Icon icon={ImageIcon} size={16} /> Images
                </h3>
                {(images || []).map((img: GalleryImage, index: number) => (
                    <div key={index} className="p-3 border rounded-md space-y-2 bg-gray-50 relative">
                         <button
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 p-1 text-gray-400 hover:text-red-500"
                        >
                            <Trash2 size={16} />
                        </button>
                        <div>
                            <label className="text-xs text-gray-600">URL</label>
                            <input
                                type="text"
                                value={img.src}
                                onChange={(e) => handleImageChange(index, 'src', e.target.value)}
                                className="w-full p-1 border rounded-md text-sm"
                            />
                        </div>
                         <div>
                            <label className="text-xs text-gray-600">Alt Text</label>
                            <input
                                type="text"
                                value={img.alt}
                                onChange={(e) => handleImageChange(index, 'alt', e.target.value)}
                                className="w-full p-1 border rounded-md text-sm"
                            />
                        </div>
                    </div>
                ))}
                <button
                    onClick={addImage}
                    className="w-full flex items-center justify-center gap-2 p-2 border-2 border-dashed rounded-md text-sm text-gray-600 hover:bg-gray-100 hover:border-gray-400 transition"
                >
                    <Plus size={16} /> Add Image
                </button>
            </div>
        </div>
    );
};

export default GalleryBlock;