import React from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import ContentEditable from 'react-contenteditable';
// Fix: Replaced non-existent 'AspectRatio' icon with 'Ratio' from lucide-react.
import { AlignCenter, AlignLeft, AlignRight, Ratio, CaseSensitive, Film, Image as ImageIcon, Link, Play, Repeat, Settings2, Video as VideoIcon, VolumeX } from 'lucide-react';
import Icon from '../components/ui/Icon';
import ToggleControl from '../components/ui/ToggleControl';

const getVideoEmbedUrl = (url: string, autoplay: boolean, loop: boolean, muted: boolean, controls: boolean): string | null => {
    if (!url) return null;

    let videoId: string | null = null;
    let embedUrl: string | null = null;
    const params = new URLSearchParams();
    if (autoplay) params.append('autoplay', '1');
    if (muted) params.append('mute', '1');
    params.append('playsinline', '1');
    if (!controls) params.append('controls', '0');

    // YouTube
    const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/;
    let match = url.match(youtubeRegex);
    if (match) {
        videoId = match[1];
        if (loop) {
            params.append('loop', '1');
            params.append('playlist', videoId);
        }
        embedUrl = `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
        return embedUrl;
    }

    // Vimeo
    const vimeoRegex = /(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(\d+)/;
    match = url.match(vimeoRegex);
    if (match) {
        videoId = match[1];
        if (loop) params.append('loop', '1');
        if (muted) params.append('muted', '1'); // Vimeo uses 'muted' not 'mute'
        if (!controls) params.append('controls', '0');
        params.append('title', '0');
        params.append('byline', '0');
        params.append('portrait', '0');
        embedUrl = `https://player.vimeo.com/video/${videoId}?${params.toString()}`;
        return embedUrl;
    }

    return null; // Not a recognized embeddable URL
};

export const VideoBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
    const {
        videoSource = 'embed',
        videoUrl = '',
        posterUrl = '',
        autoplay = false,
        loop = false,
        muted = false,
        controls = true,
        hasCaption = true,
        caption = '',
        alignment = 'center',
        aspectRatio = '16/9',
    } = block.attributes;

    const renderVideo = () => {
        if (!videoUrl) {
            return (
                <div className="bg-gray-200 w-full h-full flex flex-col items-center justify-center text-gray-500 rounded-md p-4 text-center">
                    <VideoIcon size={48} className="mb-2" />
                    <span>Add a video URL in the settings panel to get started.</span>
                </div>
            );
        }

        if (videoSource === 'embed') {
            const embedUrl = getVideoEmbedUrl(videoUrl, autoplay, loop, muted, controls);
            if (embedUrl) {
                return (
                    <iframe
                        key={embedUrl} // Re-render iframe when settings change
                        src={embedUrl}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title="Embedded video"
                        className="w-full h-full"
                    ></iframe>
                );
            }
             return (
                <div className="bg-red-100 w-full h-full flex flex-col items-center justify-center text-red-700 rounded-md p-4 text-center">
                    <VideoIcon size={48} className="mb-2" />
                    <span>Invalid or unsupported video URL. Please use a valid YouTube or Vimeo link.</span>
                </div>
            );
        }

        // videoSource === 'local'
        return (
            <video
                key={videoUrl}
                src={videoUrl}
                poster={posterUrl || undefined}
                autoPlay={autoplay}
                loop={loop}
                muted={muted}
                controls={controls}
                playsInline
                className="w-full h-full object-cover"
            />
        );
    };
    
    const alignmentClasses: Record<string, string> = {
        left: 'mr-auto',
        center: 'mx-auto',
        right: 'ml-auto',
    };

    return (
        <figure className={`wp-block-video w-full max-w-4xl ${alignmentClasses[alignment] || 'mx-auto'}`}>
            <div className="bg-black rounded-md overflow-hidden" style={{ aspectRatio }}>
                {renderVideo()}
            </div>
            {hasCaption && (
                <figcaption className="text-center text-sm text-gray-600 mt-2">
                    <ContentEditable
                        tagName="div"
                        html={caption}
                        onChange={(e) => {
                            if (caption !== e.target.value) {
                                onChange({ caption: e.target.value });
                            }
                        }}
                        className="outline-none focus:outline-none min-h-[1em]"
                        data-placeholder="Write caption..."
                    />
                </figcaption>
            )}
        </figure>
    );
};

export const VideoSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        videoSource,
        videoUrl,
        posterUrl,
        autoplay,
        loop,
        muted,
        controls,
        hasCaption,
        alignment,
        aspectRatio,
    } = block.attributes;

    const ASPECT_RATIOS = [
        { label: '16:9', value: '16/9' },
        { label: '4:3', value: '4/3' },
        { label: '1:1', value: '1/1' },
        { label: '9:16', value: '9/16' },
    ];

    return (
        <div className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Source Type</label>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md">
                    <button
                        onClick={() => onChange({ videoSource: 'embed' })}
                        className={`px-3 py-1.5 text-sm rounded-md transition-colors flex-1 ${videoSource === 'embed' ? 'bg-white text-brand-blue shadow-sm font-semibold' : 'hover:bg-gray-200'}`}
                    >
                        Embed URL
                    </button>
                    <button
                        onClick={() => onChange({ videoSource: 'local' })}
                        className={`px-3 py-1.5 text-sm rounded-md transition-colors flex-1 ${videoSource === 'local' ? 'bg-white text-brand-blue shadow-sm font-semibold' : 'hover:bg-gray-200'}`}
                    >
                        Local File
                    </button>
                </div>
            </div>

            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Link} size={16} /> Video URL
                </label>
                <input
                    type="text"
                    value={videoUrl || ''}
                    onChange={(e) => onChange({ videoUrl: e.target.value })}
                    className="w-full p-2 border rounded-md"
                    placeholder={videoSource === 'embed' ? 'YouTube, Vimeo...' : 'https://.../video.mp4'}
                />
            </div>

            {videoSource === 'local' && (
                <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={ImageIcon} size={16} /> Poster Image URL
                    </label>
                    <input
                        type="text"
                        value={posterUrl || ''}
                        onChange={(e) => onChange({ posterUrl: e.target.value })}
                        className="w-full p-2 border rounded-md"
                        placeholder="https://.../poster.jpg"
                    />
                </div>
            )}
            
            <hr />

            <div className="space-y-3">
                 <h3 className="text-sm font-medium text-gray-700">Playback Settings</h3>
                 <ToggleControl id="autoplay" label="Autoplay" checked={autoplay} onChange={checked => onChange({ autoplay: checked })} icon={Play} />
                 <ToggleControl id="loop" label="Loop" checked={loop} onChange={checked => onChange({ loop: checked })} icon={Repeat} />
                 <ToggleControl id="muted" label="Muted" checked={muted} onChange={checked => onChange({ muted: checked })} icon={VolumeX} />
                 <ToggleControl id="controls" label="Playback Controls" checked={controls} onChange={checked => onChange({ controls: checked })} icon={Settings2} />
            </div>

            <hr />

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alignment</label>
                <div className="flex items-center gap-2">
                    {[
                        { icon: AlignLeft, value: 'left' },
                        { icon: AlignCenter, value: 'center' },
                        { icon: AlignRight, value: 'right' },
                    ].map(({ icon: IconComponent, value }) => (
                         <button
                            key={value}
                            onClick={() => onChange({ alignment: value })}
                            className={`p-2 rounded-md transition-colors flex-1 flex justify-center ${alignment === value ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'}`}
                        >
                            <IconComponent size={18} />
                        </button>
                    ))}
                </div>
            </div>

            <div>
                {/* Fix: Replaced non-existent 'AspectRatio' icon with 'Ratio'. */}
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Ratio} size={16} /> Aspect Ratio
                </label>
                <select
                    value={aspectRatio}
                    onChange={(e) => onChange({ aspectRatio: e.target.value })}
                    className="w-full p-2 border rounded-md bg-white"
                >
                    {ASPECT_RATIOS.map(ratio => (
                        <option key={ratio.value} value={ratio.value}>{ratio.label}</option>
                    ))}
                </select>
            </div>
            
             <ToggleControl id="has-caption" label="Show Caption" checked={hasCaption} onChange={checked => onChange({ hasCaption: checked })} icon={CaseSensitive} />
        </div>
    );
};