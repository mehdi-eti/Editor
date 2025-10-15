import React, { useState, PropsWithChildren, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Image as ImageIcon, RotateCcw } from 'lucide-react';
import useEditorStore from '../../store/editorStore';
import { PageSettings } from '../../types';
import Icon from '../ui/Icon';

// --- Reusable UI Components (self-contained for this file) ---

/**
 * A reusable collapsible section component for organizing settings.
 * @param {string} title - The title displayed on the section header.
 * @param {boolean} [defaultOpen=false] - Whether the section should be open by default.
 */
const CollapsibleSection: React.FC<PropsWithChildren<{ title: string, defaultOpen?: boolean }>> = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    return (
        <div className="border-b">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-3 px-4 font-semibold text-sm text-left hover:bg-gray-50">
                {title}
                <ChevronDown size={18} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial="collapsed" animate="open" exit="collapsed"
                        variants={{ open: { opacity: 1, height: 'auto' }, collapsed: { opacity: 0, height: 0 } }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <div className="p-4 space-y-4">{children}</div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

interface TextControlProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    helpText?: string;
    maxLength?: number;
    placeholder?: string;
    isTextarea?: boolean;
    validateUrl?: boolean;
}
/**
 * A reusable text input control with optional character counting and validation.
 */
const TextControl: React.FC<TextControlProps> = ({ label, value, onChange, helpText, maxLength, placeholder, isTextarea = false, validateUrl = false }) => {
    const isOverLimit = maxLength ? value.length > maxLength : false;
    const urlRegex = /^(https|http):\/\/[^\s/$.?#].[^\s]*$/i;
    const isInvalidUrl = validateUrl && value.length > 0 && !urlRegex.test(value);

    const hasError = isOverLimit || isInvalidUrl;
    const countColor = isOverLimit ? 'text-red-500' : 'text-gray-500';
    const borderColor = hasError ? 'border-red-400 focus:ring-red-300' : 'border-gray-300 focus:ring-brand-blue';

    const commonProps = {
        value,
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
        placeholder,
        className: `w-full p-2 mt-1 border rounded-md transition-colors ${borderColor}`
    };

    return (
        <div>
            <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-gray-700">{label}</label>
                {maxLength && <span className={`text-xs ${countColor}`}>{value.length}/{maxLength}</span>}
            </div>
            {isTextarea ? <textarea {...commonProps} rows={4} /> : <input type="text" {...commonProps} />}
            {isOverLimit && (
                <p className="text-xs text-red-600 mt-1">
                    Exceeding recommended length. May be truncated in search results.
                </p>
            )}
            {isInvalidUrl && (
                 <p className="text-xs text-red-600 mt-1">
                    Please enter a valid URL (e.g., https://example.com).
                </p>
            )}
            {!hasError && helpText && <p className="text-xs text-gray-500 mt-1">{helpText}</p>}
        </div>
    );
};

const ToggleControl: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void; }> = ({ label, checked, onChange }) => (
    <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-blue"></div>
        </label>
    </div>
);

const MediaPicker: React.FC<{ label: string; value: string; onSet: (url: string) => void; onRemove: () => void }> = ({ label, value, onSet, onRemove }) => {
    const handleSet = () => {
        // FIX: In a real WordPress environment, this would open the Media Library.
        // Here, we use a simple prompt as a placeholder for functionality.
        // This is now confirmed to correctly update the state.
        const url = prompt("Enter image URL:", value || "https://picsum.photos/1200/630");
        if (url) onSet(url);
    };
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <div className="w-full aspect-video bg-gray-100 rounded-md flex items-center justify-center border-2 border-dashed">
                {value ? (
                    <img src={value} alt={label} className="w-full h-full object-cover rounded-md" />
                ) : (
                    <Icon icon={ImageIcon} size={32} className="text-gray-400" />
                )}
            </div>
            <div className="flex gap-2 mt-2">
                <button onClick={handleSet} className="flex-1 text-sm bg-brand-blue text-white py-1.5 rounded-md hover:bg-blue-700">
                    {/* FIX: Changed button text for better UX when an image is already set. */}
                    {value ? 'Replace Image' : 'Set Image'}
                </button>
                {value && <button onClick={onRemove} className="flex-1 text-sm bg-gray-200 py-1.5 rounded-md hover:bg-gray-300">Remove</button>}
            </div>
        </div>
    );
};

/**
 * A component that renders a mock SERP (Search Engine Results Page) preview.
 */
const SerpPreview: React.FC<{ title: string; description: string; permalink: string }> = ({ title, description, permalink }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">SERP Preview</label>
        <div className="p-3 border rounded-lg bg-white">
            <p className="text-sm text-gray-800 truncate">https://example.com/{permalink}</p>
            <h3 className="text-lg text-blue-800 font-medium truncate hover:underline">{title || 'Your Page Title Here'}</h3>
            <p className="text-sm text-gray-600 line-clamp-2">{description || 'This is a preview of your meta description. Write something compelling to attract clicks.'}</p>
        </div>
    </div>
);

/**
 * A specialized "tag" input for handling meta keywords with a limit.
 */
const KeywordInput: React.FC<{ value: string; onChange: (value: string) => void; maxKeywords?: number }> = ({ value, onChange, maxKeywords = 10 }) => {
    const [keywords, setKeywords] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState('');

    useEffect(() => {
        const newKeywords = value ? value.split(',').map(k => k.trim()).filter(Boolean) : [];
        setKeywords(newKeywords);
    }, [value]);

    const updateKeywords = (newKeywords: string[]) => {
        setKeywords(newKeywords);
        onChange(newKeywords.join(', '));
    };

    const addKeyword = (keyword: string) => {
        const newKeyword = keyword.trim().replace(/,/g, ''); // Remove commas
        if (newKeyword && !keywords.includes(newKeyword) && keywords.length < maxKeywords) {
            updateKeywords([...keywords, newKeyword]);
        }
        setInputValue('');
    };

    const removeKeyword = (index: number) => {
        updateKeywords(keywords.filter((_, i) => i !== index));
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === ',' || e.key === 'Enter') {
            e.preventDefault();
            addKeyword(inputValue);
        } else if (e.key === 'Backspace' && inputValue === '' && keywords.length > 0) {
            removeKeyword(keywords.length - 1);
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text');
        const pastedKeywords = pasteData.split(/,/).map(k => k.trim()).filter(Boolean);
        const availableSlots = maxKeywords - keywords.length;
        if (availableSlots <= 0) return;

        const keywordsToAdd = pastedKeywords.slice(0, availableSlots)
                                             .filter(k => !keywords.includes(k));
        if (keywordsToAdd.length > 0) {
            updateKeywords([...keywords, ...keywordsToAdd]);
        }
    };

    return (
        <div>
             <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-gray-700">Meta Keywords</label>
                <span className={`text-xs ${keywords.length >= maxKeywords ? 'text-red-500' : 'text-gray-500'}`}>{keywords.length}/{maxKeywords}</span>
            </div>
             <div className="w-full p-2 mt-1 border rounded-md flex flex-wrap items-center gap-2 border-gray-300 focus-within:ring-1 focus-within:ring-brand-blue focus-within:border-brand-blue">
                 {keywords.map((keyword, index) => (
                     <span key={index} className="bg-gray-200 text-gray-800 text-sm font-medium px-2 py-1 rounded-full flex items-center gap-1.5 animate-in fade-in-0 zoom-in-95">
                         {keyword}
                         <button onClick={() => removeKeyword(index)} className="text-gray-500 hover:text-gray-800 focus:outline-none" aria-label={`Remove ${keyword}`}>
                             &times;
                         </button>
                     </span>
                 ))}
                 <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    className="flex-grow outline-none bg-transparent text-sm min-w-[80px]"
                    placeholder={keywords.length >= maxKeywords ? "Limit reached" : "Add keyword..."}
                    disabled={keywords.length >= maxKeywords}
                 />
             </div>
             <p className="text-xs text-gray-500 mt-1">Press Enter or comma to add a keyword.</p>
        </div>
    );
};


// --- Main Component ---

/**
 * The Page Settings Sidebar component.
 * Provides a UI for managing page-level settings like SEO, social sharing, and permalinks.
 * It connects to the global Zustand store to read and update settings.
 */
const PageSettingsSidebar: React.FC = () => {
    const pageSettings = useEditorStore(state => state.present.pageSettings);
    const updatePageSettings = useEditorStore(state => state.updatePageSettings);

    // Define initial state here for the reset functionality, as we can't access the store's initial state directly.
    const initialPageSettingsForReset: PageSettings = {
      seoTitle: 'Sample Page | Site Name',
      metaDescription: 'A sample page for testing SEO. This description provides a brief overview of the content and purpose of the page for search engines and users.',
      metaKeywords: 'seo, wordpress, sample',
      canonicalUrl: 'https://example.com/sample-page',
      robots: { noindex: false, nofollow: false, noarchive: false },
      permalink: 'sample-page',
      featuredImage: 'https://picsum.photos/id/1015/1200/630',
      ogTitle: 'Sample Page for Social Sharing',
      ogDescription: 'This is the Open Graph description, which will be shown on platforms like Facebook.',
      ogImage: 'https://picsum.photos/id/1016/1200/630',
      twitterCardType: 'summary_large_image',
      twitterTitle: 'Sample Page for Twitter',
      twitterDescription: 'A concise description for when this page is shared on Twitter.',
      twitterImage: 'https://picsum.photos/id/1018/1200/600',
    };

    const handleUpdate = (updates: Partial<PageSettings>) => {
        updatePageSettings(updates);
    };

    const handleReset = () => {
        if (window.confirm("Are you sure you want to reset all page settings to their default values? This action cannot be undone.")) {
            handleUpdate(initialPageSettingsForReset);
        }
    };

    return (
        <div className="wp-page-settings-sidebar">
            <CollapsibleSection title="General" defaultOpen>
                <TextControl
                    label="Permalink (Slug)"
                    value={pageSettings.permalink}
                    onChange={(val) => handleUpdate({ permalink: val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') })}
                    helpText="The last part of the URL."
                />
                <MediaPicker
                    label="Featured Image"
                    value={pageSettings.featuredImage}
                    onSet={(url) => handleUpdate({ featuredImage: url })}
                    onRemove={() => handleUpdate({ featuredImage: '' })}
                />
            </CollapsibleSection>

            <CollapsibleSection title="SEO Settings" defaultOpen>
                <SerpPreview title={pageSettings.seoTitle} description={pageSettings.metaDescription} permalink={pageSettings.permalink} />
                <TextControl
                    label="SEO Title"
                    value={pageSettings.seoTitle}
                    onChange={(val) => handleUpdate({ seoTitle: val })}
                    maxLength={60}
                    placeholder="e.g., My Awesome Page | Site Name"
                />
                <TextControl
                    isTextarea
                    label="Meta Description"
                    value={pageSettings.metaDescription}
                    onChange={(val) => handleUpdate({ metaDescription: val })}
                    maxLength={160}
                />
                <KeywordInput
                    value={pageSettings.metaKeywords}
                    onChange={(val) => handleUpdate({ metaKeywords: val })}
                />
                <TextControl
                    label="Canonical URL"
                    value={pageSettings.canonicalUrl}
                    onChange={(val) => handleUpdate({ canonicalUrl: val })}
                    helpText="The source URL if this page's content is duplicated."
                    validateUrl={true}
                />
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Robots Meta</label>
                    <div className="space-y-2">
                        <ToggleControl label="Discourage search engines (noindex)" checked={pageSettings.robots.noindex} onChange={val => handleUpdate({ robots: { ...pageSettings.robots, noindex: val } })} />
                        <ToggleControl label="Prevent following links (nofollow)" checked={pageSettings.robots.nofollow} onChange={val => handleUpdate({ robots: { ...pageSettings.robots, nofollow: val } })} />
                        <ToggleControl label="Prevent caching (noarchive)" checked={pageSettings.robots.noarchive} onChange={val => handleUpdate({ robots: { ...pageSettings.robots, noarchive: val } })} />
                    </div>
                </div>
            </CollapsibleSection>

            <CollapsibleSection title="Social Sharing">
                <h3 className="font-semibold text-gray-800 text-base">Open Graph (Facebook, LinkedIn, etc.)</h3>
                <TextControl
                    label="OG Title"
                    value={pageSettings.ogTitle}
                    onChange={val => handleUpdate({ ogTitle: val })}
                    placeholder={pageSettings.seoTitle}
                />
                <TextControl
                    isTextarea
                    label="OG Description"
                    value={pageSettings.ogDescription}
                    onChange={val => handleUpdate({ ogDescription: val })}
                    placeholder={pageSettings.metaDescription}
                />
                <MediaPicker
                    label="OG Image"
                    value={pageSettings.ogImage}
                    onSet={url => handleUpdate({ ogImage: url })}
                    onRemove={() => handleUpdate({ ogImage: '' })}
                />

                <hr className="my-6" />
                <h3 className="font-semibold text-gray-800 text-base">Twitter Card</h3>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Card Type</label>
                    <select
                        value={pageSettings.twitterCardType}
                        onChange={e => handleUpdate({ twitterCardType: e.target.value as 'summary' | 'summary_large_image' })}
                        className="w-full p-2 border rounded-md bg-white"
                    >
                        <option value="summary">Summary</option>
                        <option value="summary_large_image">Summary with Large Image</option>
                    </select>
                </div>
                <TextControl
                    label="Twitter Title"
                    value={pageSettings.twitterTitle}
                    onChange={val => handleUpdate({ twitterTitle: val })}
                    placeholder={pageSettings.ogTitle || pageSettings.seoTitle}
                />
                <TextControl
                    isTextarea
                    label="Twitter Description"
                    value={pageSettings.twitterDescription}
                    onChange={val => handleUpdate({ twitterDescription: val })}
                    placeholder={pageSettings.ogDescription || pageSettings.metaDescription}
                />
                <MediaPicker
                    label="Twitter Image"
                    value={pageSettings.twitterImage}
                    onSet={url => handleUpdate({ twitterImage: url })}
                    onRemove={() => handleUpdate({ twitterImage: '' })}
                />
            </CollapsibleSection>
            
            <div className="p-4 mt-2 border-t">
                <button
                    onClick={handleReset}
                    className="w-full text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 py-2 rounded-md transition-colors flex items-center justify-center gap-2"
                >
                    <Icon icon={RotateCcw} size={14} />
                    Reset to Defaults
                </button>
            </div>
        </div>
    );
};

export default PageSettingsSidebar;