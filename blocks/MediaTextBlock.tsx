import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Block, BlockEditProps, BlockSettingsProps } from '../types';
import BlockWrapper from '../components/editor/BlockWrapper';
import { blockRegistry } from './index';
import { AlignStartVertical, AlignCenterVertical, AlignEndVertical, PlusCircle, Image as ImageIcon, PanelLeft, PanelRight, Smartphone, CaseSensitive, StretchHorizontal, Video, Play, Repeat, VolumeX, Pilcrow, Code, Palette, CornerDownLeft } from 'lucide-react';
import Icon from '../components/ui/Icon';
import ToggleControl from '../components/ui/ToggleControl';

const getVideoEmbedUrl = (url: string, autoplay: boolean, loop: boolean, muted: boolean): string | null => {
    if (!url) return null;

    let videoId: string | null = null;
    let embedUrl: string | null = null;

    // YouTube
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
    
    return null;
};

// Main Edit Component
export const MediaTextBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        mediaType = 'image', mediaPosition = 'left', mediaUrl = '', mediaAlt = '', videoUrl = '',
        focalPoint = { x: 0.5, y: 0.5 }, autoplay = false, loop = false, muted = true, mediaWidth = 50,
        verticalAlignment = 'top', stackOnMobile = true, backgroundColor = 'transparent', padding = 16,
        innerBlocks = [], anchor, className
    } = block.attributes;

    const mediaContainerId = `media-text-media-${block.id}`;
    const contentContainerId = `media-text-content-${block.id}`;

    const updateInnerBlocks = (newInnerBlocks: Block[]) => {
        onChange({ innerBlocks: newInnerBlocks });
    };

    const handleAddInnerBlock = (blockType: string) => {
        const config = blockRegistry[blockType];
        const newBlock: Block = { id: uuidv4(), type: blockType, attributes: config.defaultAttributes };
        updateInnerBlocks([...(innerBlocks || []), newBlock]);
    };

    const handleRemoveInnerBlock = (blockId: string) => {
        updateInnerBlocks((innerBlocks || []).filter((b: Block) => b.id !== blockId));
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
    
    // Fix: Replaced invalid inline media queries with an injected <style> tag for responsive styles.
    // This pattern is already used in other components like ColumnsBlock.
    const responsiveStyles = `
        @media (min-width: 768px) {
            #${mediaContainerId} {
                flex-basis: ${mediaWidth}%;
            }
            #${contentContainerId} {
                flex-basis: ${100 - mediaWidth}%;
            }
        }
    `;

    const containerStyle: React.CSSProperties = {
        backgroundColor,
        padding: `${padding}px`,
    };

    const containerClasses = [
        'flex w-full',
        stackOnMobile ? 'flex-col md:flex-row' : 'flex-row',
        mediaPosition === 'right' ? 'md:flex-row-reverse' : '',
        verticalAlignment === 'top' ? 'md:items-start' : '',
        verticalAlignment === 'center' ? 'md:items-center' : '',
        verticalAlignment === 'bottom' ? 'md:items-end' : '',
        className || '',
    ].join(' ');

    const mediaStyle: React.CSSProperties = {};
    const contentStyle: React.CSSProperties = {};

    if (!stackOnMobile) {
        mediaStyle.flexBasis = `${mediaWidth}%`;
        contentStyle.flexBasis = `${100 - mediaWidth}%`;
    }

    const renderMedia = () => {
        if (mediaType === 'video' && videoUrl) {
            const embedUrl = getVideoEmbedUrl(videoUrl, autoplay, loop, muted);
            if (embedUrl) {
                return (
                    <div className="aspect-video w-full">
                        <iframe src={embedUrl} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen title="Embedded video" className="w-full h-full rounded-md"></iframe>
                    </div>
                );
            }
            return <video key={videoUrl} src={videoUrl} autoPlay={autoplay} loop={loop} muted={muted} controls className="w-full h-auto object-cover rounded-md" />;
        }

        if (mediaType === 'image' && mediaUrl) {
            const imgStyle: React.CSSProperties = { objectPosition: `${focalPoint.x * 100}% ${focalPoint.y * 100}%` };
            return <img src={mediaUrl} alt={mediaAlt} className="w-full h-auto object-cover rounded-md" style={imgStyle} />;
        }
        
        return (
            <div className="bg-gray-200 aspect-video w-full flex flex-col items-center justify-center text-gray-500 rounded-md p-4 text-center">
                <ImageIcon size={48} className="mb-2" />
                <span>Add a media URL in settings.</span>
            </div>
        );
    };

    return (
        <>
            {stackOnMobile && <style>{responsiveStyles}</style>}
            <div id={anchor || undefined} className={containerClasses} style={containerStyle}>
                <figure id={mediaContainerId} className="flex-shrink-0 w-full md:w-auto p-4" style={mediaStyle}>
                   {renderMedia()}
                </figure>
                <div id={contentContainerId} className="flex-grow min-w-0 w-full md:w-auto p-4" style={contentStyle}>
                     <div className="w-full h-full space-y-2">
                        {(innerBlocks || []).map((innerBlock: Block) => (
                            <BlockWrapper key={innerBlock.id} block={innerBlock} onRemove={() => handleRemoveInnerBlock(innerBlock.id)} onDuplicate={() => handleDuplicateInnerBlock(innerBlock.id)} />
                        ))}
                        <button onClick={() => handleAddInnerBlock('core/paragraph')} className="w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed rounded-md text-sm text-gray-500 hover:bg-gray-100 hover:border-gray-400 transition" aria-label="Add block to text column">
                            <PlusCircle size={16} /> Add Block
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

// Settings Panel Component
export const MediaTextSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        mediaType = 'image', mediaPosition = 'left', mediaUrl = '', mediaAlt = '', videoUrl = '',
        focalPoint = { x: 0.5, y: 0.5 }, autoplay = false, loop = false, muted = true,
        mediaWidth = 50, verticalAlignment = 'top', stackOnMobile = true, backgroundColor, padding,
        anchor, className
    } = block.attributes;

    return (
        <div className="space-y-4">
            {/* Media Section */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Media</h3>
            <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <div className="flex items-center gap-2">
                    <button onClick={() => onChange({ mediaType: 'image' })} className={`p-2 rounded-md transition-colors flex-1 flex items-center justify-center gap-2 ${mediaType === 'image' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}>
                        <ImageIcon size={18} /><span>Image</span>
                    </button>
                    <button onClick={() => onChange({ mediaType: 'video' })} className={`p-2 rounded-md transition-colors flex-1 flex items-center justify-center gap-2 ${mediaType === 'video' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}>
                        <Video size={18} /><span>Video</span>
                    </button>
                </div>
            </div>
            {mediaType === 'image' && (
                <div className="space-y-4 p-3 border rounded-md bg-gray-50/50">
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={ImageIcon} size={16} /> Image URL</label>
                        <input type="text" value={mediaUrl} onChange={(e) => onChange({ mediaUrl: e.target.value })} className="w-full p-2 border rounded-md" placeholder="https://..." />
                    </div>
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={CaseSensitive} size={16} /> Alt Text</label>
                        <input type="text" value={mediaAlt} onChange={(e) => onChange({ mediaAlt: e.target.value })} className="w-full p-2 border rounded-md" placeholder="Describe the image" />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-gray-500">Focal Point</label>
                        <div className="flex gap-2">
                           <input title="Horizontal" type="range" min="0" max="1" step="0.01" value={focalPoint.x} onChange={e => onChange({ focalPoint: { ...focalPoint, x: parseFloat(e.target.value) } })} className="w-full"/>
                           <input title="Vertical" type="range" min="0" max="1" step="0.01" value={focalPoint.y} onChange={e => onChange({ focalPoint: { ...focalPoint, y: parseFloat(e.target.value) } })} className="w-full"/>
                        </div>
                    </div>
                </div>
            )}
            {mediaType === 'video' && (
                <div className="space-y-4 p-3 border rounded-md bg-gray-50/50">
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Video} size={16} /> Video URL</label>
                        <input type="text" value={videoUrl} onChange={(e) => onChange({ videoUrl: e.target.value })} className="w-full p-2 border rounded-md" placeholder="YouTube, Vimeo, or .mp4" />
                    </div>
                    <ToggleControl id="autoplay" label="Autoplay" checked={autoplay} onChange={c => onChange({ autoplay: c })} icon={Play} />
                    <ToggleControl id="loop" label="Loop" checked={loop} onChange={c => onChange({ loop: c })} icon={Repeat} />
                    <ToggleControl id="muted" label="Muted" checked={muted} onChange={c => onChange({ muted: c })} icon={VolumeX} />
                </div>
            )}
            <hr />
            {/* Layout Section */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Layout</h3>
            <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Media Position</label>
                <div className="flex items-center gap-2">
                    <button onClick={() => onChange({ mediaPosition: 'left' })} className={`p-2 rounded-md transition-colors flex-1 flex items-center justify-center gap-2 ${mediaPosition === 'left' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}>
                        <PanelLeft size={18} /><span>Left</span>
                    </button>
                    <button onClick={() => onChange({ mediaPosition: 'right' })} className={`p-2 rounded-md transition-colors flex-1 flex items-center justify-center gap-2 ${mediaPosition === 'right' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}>
                        <PanelRight size={18} /><span>Right</span>
                    </button>
                </div>
            </div>
            <div>
                <label htmlFor="media-width" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={StretchHorizontal} size={16} /> Media Width</label>
                <input id="media-width" type="range" min="20" max="80" value={mediaWidth} onChange={(e) => onChange({ mediaWidth: parseInt(e.target.value, 10) })} className="w-full" />
                <div className="text-center text-sm text-gray-500">{mediaWidth}%</div>
            </div>
            <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Vertical Alignment</label>
                <div className="flex items-center gap-2">
                    <button onClick={() => onChange({ verticalAlignment: 'top' })} className={`p-2 rounded-md transition-colors flex-1 justify-center flex ${verticalAlignment === 'top' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}><AlignStartVertical size={18} /></button>
                    <button onClick={() => onChange({ verticalAlignment: 'center' })} className={`p-2 rounded-md transition-colors flex-1 justify-center flex ${verticalAlignment === 'center' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}><AlignCenterVertical size={18} /></button>
                    <button onClick={() => onChange({ verticalAlignment: 'bottom' })} className={`p-2 rounded-md transition-colors flex-1 justify-center flex ${verticalAlignment === 'bottom' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}><AlignEndVertical size={18} /></button>
                </div>
            </div>
            <ToggleControl id="stack-on-mobile" label="Stack on mobile" checked={stackOnMobile} onChange={(c) => onChange({ stackOnMobile: c })} icon={Smartphone} />
            <hr />
            {/* Design Section */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Design</h3>
             <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Palette} size={16} /> Background Color</label>
                <input type="color" value={backgroundColor || '#FFFFFF'} onChange={(e) => onChange({ backgroundColor: e.target.value })} className="w-full h-10 p-1 border rounded-md"/>
            </div>
            <div>
                <label htmlFor="padding" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={CornerDownLeft} size={16} /> Padding</label>
                <input id="padding" type="range" min="0" max="64" value={padding} onChange={(e) => onChange({ padding: parseInt(e.target.value, 10) })} className="w-full"/>
                <div className="text-center text-sm text-gray-500">{padding}px</div>
            </div>
            <hr />
            {/* Advanced Section */}
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Advanced</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Pilcrow} size={16} /> HTML Anchor</label>
                <input type="text" value={anchor || ''} onChange={(e) => onChange({ anchor: e.target.value })} className="w-full p-2 border rounded-md" placeholder="e.g., feature-section"/>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Code} size={16} /> Additional CSS Class(es)</label>
                <input type="text" value={className || ''} onChange={(e) => onChange({ className: e.target.value })} className="w-full p-2 border rounded-md" placeholder="my-custom-class"/>
            </div>
        </div>
    );
};