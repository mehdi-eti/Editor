import React, { useState, useEffect, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Block, BlockEditProps, BlockSettingsProps } from '../types';
import BlockWrapper from '../components/editor/BlockWrapper';
import { blockRegistry } from './index';
import { GripVertical, PlusCircle, Trash2, ChevronLeft, ChevronRight, Palette, Play, Repeat, CheckSquare, FastForward, MoveHorizontal, CornerDownLeft, Pilcrow, Code, Settings, StretchVertical } from 'lucide-react';
import Icon from '../components/ui/Icon';
import { Reorder, useDragControls } from 'framer-motion';
import { hexToRgba } from '../lib/utils';
import ToggleControl from '../components/ui/ToggleControl';

// Local types
export interface Slide {
    id: string;
    backgroundType: 'color' | 'image';
    backgroundColor?: string;
    imageUrl?: string;
    focalPoint?: { x: number; y: number };
    overlayColor?: string;
    overlayOpacity?: number;
    innerBlocks: Block[];
}


// --- Edit Component ---
export const SliderBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        slides = [], slideHeight = 400, autoplay = false, autoplaySpeed = 3,
        loop = true, transition = 'slide', showArrows = true, showDots = true,
        padding = 32, anchor, className, arrowColor = '#FFFFFF', dotColor = '#FFFFFF'
    } = block.attributes;

    const [currentSlide, setCurrentSlide] = useState(0);
    const timeoutRef = useRef<number | null>(null);

    const nextSlide = useCallback(() => {
        setCurrentSlide(prev => (loop ? (prev + 1) % slides.length : Math.min(prev + 1, slides.length - 1)));
    }, [slides.length, loop]);

    const prevSlide = useCallback(() => {
        setCurrentSlide(prev => (loop ? (prev - 1 + slides.length) % slides.length : Math.max(prev - 1, 0)));
    }, [slides.length, loop]);

    useEffect(() => {
        if (autoplay && slides.length > 1) {
            timeoutRef.current = window.setTimeout(nextSlide, autoplaySpeed * 1000);
            return () => { if(timeoutRef.current) clearTimeout(timeoutRef.current); };
        }
    }, [currentSlide, autoplay, autoplaySpeed, slides.length, nextSlide]);
    
    // --- Inner Block Handlers ---
    const updateSlide = (slideId: string, updates: Partial<Slide>) => {
        const newSlides = slides.map((s: Slide) => s.id === slideId ? { ...s, ...updates } : s);
        onChange({ slides: newSlides });
    };

    const handleAddInnerBlock = (slideId: string, blockType: string) => {
        const slide = slides.find((s: Slide) => s.id === slideId);
        if (slide) {
            const newBlock = { id: uuidv4(), type: blockType, attributes: blockRegistry[blockType].defaultAttributes };
            updateSlide(slideId, { innerBlocks: [...(slide.innerBlocks || []), newBlock] });
        }
    };
    
    const handleRemoveInnerBlock = (slideId: string, blockId: string) => {
        const slide = slides.find((s: Slide) => s.id === slideId);
        if (slide) {
             updateSlide(slideId, { innerBlocks: (slide.innerBlocks || []).filter((b: Block) => b.id !== blockId) });
        }
    };

    const handleDuplicateInnerBlock = (slideId: string, blockId: string) => {
        const slide = slides.find((s: Slide) => s.id === slideId);
        if (slide) {
            const blocks = [...(slide.innerBlocks || [])];
            const idx = blocks.findIndex(b => b.id === blockId);
            if (idx > -1) {
                blocks.splice(idx + 1, 0, { ...blocks[idx], id: uuidv4() });
                updateSlide(slideId, { innerBlocks: blocks });
            }
        }
    };

    const slidesContainerStyle: React.CSSProperties = transition === 'slide' ? { transform: `translateX(-${currentSlide * 100}%)`, width: `${slides.length * 100}%` } : {};

    return (
        <div id={anchor || undefined} className={`wp-block-custom-slider ${className || ''}`} style={{ height: `${slideHeight}px` }}>
            <div className={`h-full wp-block-custom-slider__slides--${transition}`} style={slidesContainerStyle}>
                {slides.map((slide: Slide, index: number) => {
                    const slideStyle: React.CSSProperties = {
                        backgroundColor: slide.backgroundType === 'color' ? slide.backgroundColor : undefined,
                    };
                    if (slide.backgroundType === 'image' && slide.imageUrl) {
                        slideStyle.backgroundImage = `url('${slide.imageUrl}')`;
                        slideStyle.backgroundPosition = `${(slide.focalPoint?.x || 0.5) * 100}% ${(slide.focalPoint?.y || 0.5) * 100}%`;
                        slideStyle.backgroundSize = 'cover';
                    }

                    return (
                        <div key={slide.id} className={`h-full wp-block-custom-slider__slide wp-block-custom-slider__slide--${transition} ${index === currentSlide ? 'is-active' : ''}`} style={slideStyle}>
                             <div className="absolute inset-0 z-10" style={{ backgroundColor: hexToRgba(slide.overlayColor || '#000000', slide.overlayOpacity || 0) }}></div>
                             <div className="relative z-20 h-full w-full flex flex-col items-center justify-center space-y-4" style={{ padding: `${padding}px`}}>
                                {(slide.innerBlocks || []).map((innerBlock: Block) => (
                                    <BlockWrapper key={innerBlock.id} block={innerBlock} onRemove={() => handleRemoveInnerBlock(slide.id, innerBlock.id)} onDuplicate={() => handleDuplicateInnerBlock(slide.id, innerBlock.id)} />
                                ))}
                                <button onClick={() => handleAddInnerBlock(slide.id, 'core/paragraph')} className="w-full max-w-xs flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed border-white/30 rounded-md text-sm text-white/70 hover:bg-white/10 hover:border-white/50 transition">
                                    <PlusCircle size={16} /> Add Block
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {showArrows && slides.length > 1 && (
                <>
                    <button onClick={prevSlide} className="wp-block-custom-slider__arrow wp-block-custom-slider__arrow--prev" aria-label="Previous slide" style={{color: arrowColor}}><ChevronLeft size={24} /></button>
                    <button onClick={nextSlide} className="wp-block-custom-slider__arrow wp-block-custom-slider__arrow--next" aria-label="Next slide" style={{color: arrowColor}}><ChevronRight size={24} /></button>
                </>
            )}

            {showDots && slides.length > 1 && (
                <div className="wp-block-custom-slider__dots">
                    {slides.map((_: any, index: number) => (
                        <button key={index} onClick={() => setCurrentSlide(index)} className={`wp-block-custom-slider__dot ${index === currentSlide ? 'is-active' : ''}`} style={{ backgroundColor: index === currentSlide ? dotColor : 'rgba(255,255,255,0.5)'}} aria-label={`Go to slide ${index + 1}`}></button>
                    ))}
                </div>
            )}
        </div>
    );
};

// --- Settings Components ---
const SlideItemSetting: React.FC<{ slide: Slide, onUpdate: (id: string, updates: Partial<Slide>) => void, onRemove: (id: string) => void }> = ({ slide, onUpdate, onRemove }) => {
    const dragControls = useDragControls();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    return (
        <Reorder.Item value={slide} dragListener={false} dragControls={dragControls} className="bg-gray-50 p-2 rounded-md border">
            <div className="flex items-center gap-2">
                <button onPointerDown={(e) => dragControls.start(e)} className="p-1 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"><GripVertical size={18} /></button>
                <span className="text-sm font-medium flex-grow truncate">Slide</span>
                <button onClick={() => setIsSettingsOpen(!isSettingsOpen)} className="p-1 text-gray-500 hover:text-brand-blue"><Settings size={16} /></button>
                <button onClick={() => onRemove(slide.id)} className="p-1 text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
            </div>
            {isSettingsOpen && (
                <div className="p-3 mt-2 border-t space-y-3">
                     <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                        <button onClick={() => onUpdate(slide.id, { backgroundType: 'color' })} className={`flex-1 p-1 text-xs rounded ${slide.backgroundType === 'color' ? 'bg-white shadow-sm text-brand-blue' : 'hover:bg-gray-200'}`}>Color</button>
                        <button onClick={() => onUpdate(slide.id, { backgroundType: 'image' })} className={`flex-1 p-1 text-xs rounded ${slide.backgroundType === 'image' ? 'bg-white shadow-sm text-brand-blue' : 'hover:bg-gray-200'}`}>Image</button>
                     </div>
                     {slide.backgroundType === 'color' && <input type="color" value={slide.backgroundColor} onChange={e => onUpdate(slide.id, { backgroundColor: e.target.value })} className="w-full h-8 p-1 border rounded" />}
                     {slide.backgroundType === 'image' && <input type="text" value={slide.imageUrl} onChange={e => onUpdate(slide.id, { imageUrl: e.target.value })} placeholder="Image URL..." className="w-full p-1 border rounded text-xs" />}
                     <div>
                        <label className="text-xs font-medium text-gray-500">Overlay Opacity</label>
                        <input type="range" min="0" max="1" step="0.1" value={slide.overlayOpacity} onChange={e => onUpdate(slide.id, { overlayOpacity: parseFloat(e.target.value) })} className="w-full"/>
                     </div>
                </div>
            )}
        </Reorder.Item>
    );
};


export const SliderSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const { slides = [], slideHeight, autoplay, autoplaySpeed, loop, transition, showArrows, showDots, padding, arrowColor, dotColor, anchor, className } = block.attributes;

    const updateSlides = (newSlides: Slide[]) => onChange({ slides: newSlides });

    const handleAddSlide = () => {
        const newSlide: Slide = { id: uuidv4(), innerBlocks: [], backgroundType: 'color', backgroundColor: '#60a5fa', overlayOpacity: 0.2, overlayColor: '#000000' };
        updateSlides([...slides, newSlide]);
    };
    
    const handleUpdateSlide = (id: string, updates: Partial<Slide>) => {
        updateSlides(slides.map((s: Slide) => s.id === id ? { ...s, ...updates } : s));
    };

    const handleRemoveSlide = (id: string) => {
        updateSlides(slides.filter((s: Slide) => s.id !== id));
    };

    return (
        <div className="space-y-4">
             <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Slides</h3>
            <div className="space-y-2">
                <Reorder.Group axis="y" values={slides} onReorder={updateSlides}>
                    {slides.map((slide: Slide) => <SlideItemSetting key={slide.id} slide={slide} onUpdate={handleUpdateSlide} onRemove={handleRemoveSlide} />)}
                </Reorder.Group>
                <button onClick={handleAddSlide} className="w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed rounded-md text-sm text-gray-600 hover:bg-gray-100 hover:border-gray-400 transition">
                    <PlusCircle size={16} /> Add Slide
                </button>
            </div>
             <hr />
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Slider Settings</h3>
            <div>
                 <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={StretchVertical} size={16} /> Slide Height</label>
                <input type="range" min="200" max="800" value={slideHeight} onChange={e => onChange({ slideHeight: parseInt(e.target.value, 10) })} className="w-full"/>
                <div className="text-center text-sm text-gray-500">{slideHeight}px</div>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={MoveHorizontal} size={16} /> Transition</label>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                    <button onClick={() => onChange({ transition: 'slide' })} className={`flex-1 p-2 rounded text-sm ${transition === 'slide' ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}>Slide</button>
                    <button onClick={() => onChange({ transition: 'fade' })} className={`flex-1 p-2 rounded text-sm ${transition === 'fade' ? 'bg-white shadow-sm text-brand-blue font-semibold' : 'hover:bg-gray-200'}`}>Fade</button>
                </div>
            </div>
            <ToggleControl id="autoplay" label="Autoplay" checked={autoplay} onChange={c => onChange({ autoplay: c })} icon={Play} />
            {autoplay && (
                 <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={FastForward} size={16} /> Autoplay Speed (s)</label>
                    <input type="range" min="1" max="10" value={autoplaySpeed} onChange={e => onChange({ autoplaySpeed: parseInt(e.target.value, 10) })} className="w-full"/>
                    <div className="text-center text-sm text-gray-500">{autoplaySpeed}s</div>
                </div>
            )}
            <ToggleControl id="loop" label="Loop" checked={loop} onChange={c => onChange({ loop: c })} icon={Repeat} />
            <hr />
             <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Controls</h3>
            <ToggleControl id="show-arrows" label="Show Arrows" checked={showArrows} onChange={c => onChange({ showArrows: c })} icon={ChevronRight} />
            <ToggleControl id="show-dots" label="Show Dots" checked={showDots} onChange={c => onChange({ showDots: c })} icon={CheckSquare} />
            <div className="grid grid-cols-2 gap-4">
                <div>
                     <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Palette} size={16} /> Arrow Color</label>
                     <input type="color" value={arrowColor} onChange={e => onChange({ arrowColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
                 <div>
                     <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Palette} size={16} /> Dot Color</label>
                     <input type="color" value={dotColor} onChange={e => onChange({ dotColor: e.target.value })} className="w-full h-10 p-1 border rounded-md" />
                </div>
            </div>
            <hr/>
            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Advanced</h3>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Pilcrow} size={16} /> HTML Anchor</label>
                <input type="text" value={anchor || ''} onChange={(e) => onChange({ anchor: e.target.value })} className="w-full p-2 border rounded-md" placeholder="e.g., my-slider"/>
            </div>
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1"><Icon icon={Code} size={16} /> Additional CSS Class(es)</label>
                <input type="text" value={className || ''} onChange={(e) => onChange({ className: e.target.value })} className="w-full p-2 border rounded-md" placeholder="my-custom-class"/>
            </div>
        </div>
    );
};