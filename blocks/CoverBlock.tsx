import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Block, BlockEditProps, BlockSettingsProps } from '../types';
import BlockWrapper from '../components/editor/BlockWrapper';
import { blockRegistry } from './index';
import { AlignStartVertical, AlignCenterVertical, AlignEndVertical, PlusCircle, Image as ImageIcon, Video, Palette, Play, Repeat, VolumeX, StretchVertical, Rows3, AlignHorizontalJustifyStart, AlignHorizontalJustifyCenter, AlignHorizontalJustifyEnd, Telescope, CornerDownLeft, Pilcrow, Code, CaseSensitive, Minimize2 } from 'lucide-react';
import Icon from '../components/ui/Icon';
import { hexToRgba } from '../lib/utils';
import ToggleControl from '../components/ui/ToggleControl';


const getVideoEmbedUrl = (url: string, autoplay: boolean, loop: boolean, muted: boolean): string | null => {
    if (!url) return null;

    let videoId: string | null = null;
    let embedUrl: string | null = null;

    // YouTube (handles watch, embed, shorts, and youtu.be)
    const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/;
    let match = url.match(youtubeRegex);
    if (match) {
        videoId = match[1];
        const params = new URLSearchParams();
        if (autoplay) params.append('autoplay', '1');
        if (muted) params.append('mute', '1');
        if (loop) {
            params.append('loop', '1');
            params.append('playlist', videoId);
        }
        params.append('playsinline', '1');
        embedUrl = `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
        return embedUrl;
    }

    // Vimeo
    const vimeoRegex = /(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(\d+)/;
    match = url.match(vimeoRegex);
    if (match) {
        videoId = match[1];
        const params = new URLSearchParams();
        if (autoplay) params.append('autoplay', '1');
        if (loop) params.append('loop', '1');
        if (muted) params.append('muted', '1');
        params.append('title', '0');
        params.append('byline', '0');
        params.append('portrait', '0');
        embedUrl = `https://player.vimeo.com/video/${videoId}?${params.toString()}`;
        return embedUrl;
    }
    
    // Not a recognized embeddable URL, let the <video> tag handle it.
    return null;
};

export const CoverBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        backgroundType = 'image',
        imageUrl = '',
        videoUrl = '',
        gradient = '',
        focalPoint = { x: 0.5, y: 0.5 },
        backgroundColor = '#64748B',
        overlayColor = '#000000',
        overlayOpacity = 0.3,
        minHeight = 400,
        minHeightUnit = 'px',
        padding = 32,
        verticalAlignment = 'center',
        horizontalAlignment = 'center',
        textColor = '#FFFFFF',
        hasParallax = false,
        autoplay = true,
        loop = true,
        muted = true,
        innerBlocks = [],
        anchor,
        className,
    } = block.attributes;

    const updateInnerBlocks = (newInnerBlocks: Block[]) => {
        onChange({ innerBlocks: newInnerBlocks });
    };

    const handleAddInnerBlock = (blockType: string) => {
        const config = blockRegistry[blockType];
        const newBlock: Block = {
            id: uuidv4(),
            type: blockType,
            attributes: config.defaultAttributes,
        };
        const newInnerBlocks = [...(innerBlocks || []), newBlock];
        updateInnerBlocks(newInnerBlocks);
    };

    const handleRemoveInnerBlock = (blockId: string) => {
        const newInnerBlocks = (innerBlocks || []).filter((b: Block) => b.id !== blockId);
        updateInnerBlocks(newInnerBlocks);
    };

    const handleDuplicateInnerBlock = (blockId: string) => {
        const currentInnerBlocks = innerBlocks || [];
        const newInnerBlocks = [...currentInnerBlocks];
        const blockIndex = newInnerBlocks.findIndex((b: Block) => b.id === blockId);
        if (blockIndex !== -1) {
            const newBlock = { ...newInnerBlocks[blockIndex], id: uuidv4() };
            newInnerBlocks.splice(blockIndex + 1, 0, newBlock);
        }
        updateInnerBlocks(newInnerBlocks);
    };

    const renderBackgroundElement = () => {
        const baseClasses = 'absolute inset-0 w-full h-full object-cover z-0';

        switch(backgroundType) {
            case 'image':
                if (!imageUrl) return null;
                const imageStyle: React.CSSProperties = {
                    backgroundImage: `url('${imageUrl}')`,
                    backgroundPosition: `${focalPoint.x * 100}% ${focalPoint.y * 100}%`,
                    backgroundSize: 'cover',
                    backgroundRepeat: 'no-repeat',
                    backgroundAttachment: hasParallax ? 'fixed' : 'scroll',
                };
                return <div className={baseClasses} style={imageStyle}></div>;
            
            case 'video':
                if (!videoUrl) return null;
                const embedUrl = getVideoEmbedUrl(videoUrl, autoplay, loop, muted);
                if (embedUrl) {
                    return (
                        <iframe
                            src={embedUrl}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            title="Embedded video"
                            className={baseClasses}
                        ></iframe>
                    );
                }
                return (
                    <video
                        key={videoUrl}
                        src={videoUrl}
                        autoPlay={autoplay}
                        loop={loop}
                        muted={muted}
                        playsInline
                        className={baseClasses}
                    />
                );

            case 'gradient':
                 if (!gradient) return null;
                 return <div className={baseClasses} style={{ backgroundImage: gradient }}></div>;

            default:
                return null;
        }
    };
    
    const vAlignClasses: Record<string, string> = { top: 'items-start', center: 'items-center', bottom: 'items-end' };
    const hAlignClasses: Record<string, string> = { left: 'text-left', center: 'text-center', right: 'text-right' };

    const containerStyle: React.CSSProperties = {
        minHeight: `${minHeight}${minHeightUnit}`,
        backgroundColor: backgroundType === 'color' ? backgroundColor : undefined,
        color: textColor,
        padding: `${padding}px`,
    };

    return (
        <div
            id={anchor || undefined}
            className={`relative w-full flex overflow-hidden rounded-md ${className || ''}`}
            style={containerStyle}
        >
            {renderBackgroundElement()}
            <div className="absolute inset-0 z-10" style={{ backgroundColor: hexToRgba(overlayColor, overlayOpacity) }}></div>
            <div className={`relative w-full flex z-20 ${vAlignClasses[verticalAlignment]} ${hAlignClasses[horizontalAlignment]}`}>
                <div className="w-full max-w-3xl space-y-4">
                    {(innerBlocks || []).map((innerBlock: Block) => (
                        <BlockWrapper
                            key={innerBlock.id}
                            block={innerBlock}
                            onRemove={() => handleRemoveInnerBlock(innerBlock.id)}
                            onDuplicate={() => handleDuplicateInnerBlock(innerBlock.id)}
                        />
                    ))}
                    <button
                        onClick={() => handleAddInnerBlock('core/paragraph')}
                        className="w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed border-white/30 rounded-md text-sm text-white/70 hover:bg-white/10 hover:border-white/50 transition"
                        aria-label="Add block to cover"
                    >
                        <PlusCircle size={16} /> Add Block
                    </button>
                </div>
            </div>
        </div>
    );
};

export const CoverSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
     const {
        backgroundType,
        imageUrl,
        videoUrl,
        gradient,
        focalPoint,
        backgroundColor,
        overlayColor,
        overlayOpacity,
        minHeight,
        minHeightUnit,
        padding,
        verticalAlignment,
        horizontalAlignment,
        textColor,
        hasParallax,
        autoplay,
        loop,
        muted,
        anchor,
        className
    } = block.attributes;

    const handleFullHeightToggle = (isChecked: boolean) => {
        if (isChecked) {
            onChange({ minHeight: 100, minHeightUnit: 'vh' });
        } else {
            onChange({ minHeight: 400, minHeightUnit: 'px' });
        }
    };

    return (
        <div className="space-y-4">
            {/* --- Background Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Background</h3>
            <div>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                    {['Color', 'Gradient', 'Image', 'Video'].map(type => (
                        <button
                            key={type}
                            onClick={() => onChange({ backgroundType: type.toLowerCase() })}
                            className={`px-3 py-1.5 text-sm rounded-md transition-colors flex-1 ${backgroundType === type.toLowerCase() ? 'bg-white text-brand-blue shadow-sm font-semibold' : 'hover:bg-gray-200'}`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {backgroundType === 'image' && (
                <div className="space-y-4 p-3 border rounded-md bg-gray-50/50">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Icon icon={ImageIcon} size={16} /> Image URL
                    </label>
                    <input
                        type="text"
                        value={imageUrl || ''}
                        onChange={(e) => onChange({ imageUrl: e.target.value })}
                        className="w-full p-2 border rounded-md"
                        placeholder="https://example.com/image.jpg"
                    />
                    <div>
                        <label className="text-xs font-medium text-gray-500">Focal Point</label>
                        <div className="flex gap-2">
                           <input title="Horizontal Position" type="range" min="0" max="1" step="0.01" value={focalPoint.x} onChange={e => onChange({ focalPoint: { ...focalPoint, x: parseFloat(e.target.value) } })} className="w-full"/>
                           <input title="Vertical Position" type="range" min="0" max="1" step="0.01" value={focalPoint.y} onChange={e => onChange({ focalPoint: { ...focalPoint, y: parseFloat(e.target.value) } })} className="w-full"/>
                        </div>
                    </div>
                    <ToggleControl id="parallax" label="Parallax Effect" checked={hasParallax} onChange={checked => onChange({ hasParallax: checked })} icon={Telescope} />
                </div>
            )}
            {backgroundType === 'video' && (
                <div className="space-y-4 p-3 border rounded-md bg-gray-50/50">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Icon icon={Video} size={16} /> Video URL
                    </label>
                    <input
                        type="text"
                        value={videoUrl || ''}
                        onChange={(e) => onChange({ videoUrl: e.target.value })}
                        className="w-full p-2 border rounded-md"
                        placeholder="YouTube, Vimeo, or .mp4 URL"
                    />
                    <ToggleControl id="autoplay" label="Autoplay" checked={autoplay} onChange={checked => onChange({ autoplay: checked })} icon={Play} />
                    <ToggleControl id="loop" label="Loop" checked={loop} onChange={checked => onChange({ loop: checked })} icon={Repeat} />
                    <ToggleControl id="muted" label="Muted" checked={muted} onChange={checked => onChange({ muted: checked })} icon={VolumeX} />
                </div>
            )}
             {backgroundType === 'color' && (
                <div className="p-3 border rounded-md bg-gray-50/50">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Background Color
                    </label>
                    <input type="color" value={backgroundColor} onChange={(e) => onChange({ backgroundColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
            )}
            {backgroundType === 'gradient' && (
                <div className="p-3 border rounded-md bg-gray-50/50">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                       <Icon icon={Palette} size={16} /> CSS Gradient
                    </label>
                    <textarea value={gradient} onChange={(e) => onChange({ gradient: e.target.value })} className="w-full p-2 border rounded-md font-mono text-xs" rows={3} />
                </div>
            )}

            {/* --- Overlay Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Overlay</h3>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={14} /> Color
                    </label>
                    <input type="color" value={overlayColor} onChange={(e) => onChange({ overlayColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
                <div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-700 mb-1">
                        Dim Ratio
                    </label>
                    <input type="range" min="0" max="1" step="0.05" value={overlayOpacity} onChange={(e) => onChange({ overlayOpacity: parseFloat(e.target.value) })} className="w-full mt-2" />
                </div>
            </div>

            {/* --- Layout Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Layout</h3>
            <ToggleControl id="full-height" label="Full Height" checked={minHeightUnit === 'vh'} onChange={handleFullHeightToggle} icon={StretchVertical} />
            <div>
                <label htmlFor="min-height" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={StretchVertical} size={16} /> Minimum Height
                </label>
                 <input
                    id="min-height"
                    type="range"
                    min="100" max="1000" step="10"
                    value={minHeight}
                    disabled={minHeightUnit === 'vh'}
                    onChange={(e) => onChange({ minHeight: parseInt(e.target.value, 10) })}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-blue disabled:opacity-50"
                />
                <div className="text-center text-sm text-gray-500">{minHeightUnit === 'vh' ? '100vh' : `${minHeight}px`}</div>
            </div>
            <div>
                <label htmlFor="padding" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={CornerDownLeft} size={16} /> Padding
                </label>
                <input id="padding" type="range" min="0" max="128" value={padding} onChange={(e) => onChange({ padding: parseInt(e.target.value, 10) })} className="w-full"/>
                <div className="text-center text-sm text-gray-500">{padding}px</div>
            </div>
            <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Content Alignment</label>
                 <div className="flex gap-4">
                    <div className="flex-1">
                        <label className="text-xs text-gray-500 mb-1 block text-center">Vertical</label>
                         <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                            {[{ icon: AlignStartVertical, value: 'top' }, { icon: AlignCenterVertical, value: 'center' }, { icon: AlignEndVertical, value: 'bottom' }].map(({ icon: Icon, value }) => (
                                <button key={value} title={`Align ${value}`} onClick={() => onChange({ verticalAlignment: value })} className={`p-2 rounded-md transition-colors flex-1 flex justify-center ${verticalAlignment === value ? 'bg-white shadow-sm text-brand-blue' : 'hover:bg-gray-200'}`}>
                                <Icon size={18} />
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1">
                         <label className="text-xs text-gray-500 mb-1 block text-center">Horizontal</label>
                         <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                            {[{ icon: AlignHorizontalJustifyStart, value: 'left' }, { icon: AlignHorizontalJustifyCenter, value: 'center' }, { icon: AlignHorizontalJustifyEnd, value: 'right' }].map(({ icon: Icon, value }) => (
                                <button key={value} title={`Align ${value}`} onClick={() => onChange({ horizontalAlignment: value })} className={`p-2 rounded-md transition-colors flex-1 flex justify-center ${horizontalAlignment === value ? 'bg-white shadow-sm text-brand-blue' : 'hover:bg-gray-200'}`}>
                                <Icon size={18} />
                                </button>
                            ))}
                        </div>
                    </div>
                 </div>
            </div>

            {/* --- Typography Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Typography</h3>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Palette} size={16} /> Text Color
                </label>
                <input type="color" value={textColor} onChange={(e) => onChange({ textColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
            </div>

            {/* --- Advanced Section --- */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Advanced</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Pilcrow} size={16} /> HTML Anchor</label>
                <input type="text" value={anchor || ''} onChange={(e) => onChange({ anchor: e.target.value })} className="w-full p-2 border rounded-md" placeholder="e.g., hero-section"/>
            </div>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Code} size={16} /> Additional CSS Class(es)</label>
                <input type="text" value={className || ''} onChange={(e) => onChange({ className: e.target.value })} className="w-full p-2 border rounded-md" placeholder="my-custom-class"/>
            </div>
        </div>
    );
};
