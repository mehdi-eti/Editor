/** @format */

import React, { useState, useEffect, useCallback, useRef } from "react";
import { BlockEditProps, BlockSettingsProps } from "../types";
import ContentEditable from "react-contenteditable";
import {
	AlignLeft,
	AlignCenter,
	AlignRight,
	AlignJustify,
	Settings,
	Palette,
	Link as LinkIcon,
	Type,
	CaseSensitive,
	Pilcrow,
	Code as CodeIcon,
	MoveVertical,
	ChevronsUpDown,
	CaseUpper,
	Lock,
} from "lucide-react";
import { blockRegistry } from "./index";
import FontSizeControl from "../components/sidebar/FontSizeControl";
import Icon from "../components/ui/Icon";
import ToggleControl from "../components/ui/ToggleControl";

export const HeadingBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
	const {
		content,
		level,
		textAlign,
		color,
		style,
		fontSize,
		link,
		anchor,
		backgroundColor,
		lineHeight,
		letterSpacing,
		textTransform,
		margin,
		padding,
		className,
		isEditable = true,
	} = block.attributes;

	const Tag: any = level === 0 ? "p" : `h${level || 2}`;

	const [localContent, setLocalContent] = useState(content);
	const timeoutRef = useRef<number | null>(null);

	useEffect(() => {
		if (content !== localContent) {
			setLocalContent(content);
		}
	}, [content]);

	const debouncedOnChange = useCallback(
		(newAttributes: Record<string, any>) => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
			timeoutRef.current = window.setTimeout(() => {
				onChange(newAttributes);
			}, 400);
		},
		[onChange]
	);

	const handleContentChange = (e: any) => {
		const newContent = e.target.value;
		setLocalContent(newContent);
		debouncedOnChange({ content: newContent });
	};

	const blockConfig = blockRegistry[block.type];
	const styleClassName = blockConfig.styles?.find((s) => s.name === style)?.className || "";
	const finalClassName = `${styleClassName} ${className || ""}`.trim();

	const getFontSizeStyle = (): React.CSSProperties => {
		if (!fontSize || fontSize === "default") return {};
		const sizeMap: Record<string, string> = {
			small: "0.8em",
			large: "1.2em",
		};
		return { fontSize: sizeMap[fontSize] || fontSize };
	};

	const dynamicStyles: React.CSSProperties = {
		textAlign: textAlign || "left",
		color: color || "#1E293B",
		backgroundColor: backgroundColor === "transparent" ? undefined : backgroundColor,
		lineHeight: lineHeight,
		letterSpacing: letterSpacing ? `${letterSpacing}px` : undefined,
		textTransform: textTransform === "none" ? undefined : textTransform,
		margin: margin ? `${margin}px` : undefined,
		padding: padding ? `${padding}px` : undefined,
		...getFontSizeStyle(),
	};

	const commonContentEditableProps = {
		html: localContent || "",
		onChange: handleContentChange,
		className: `outline-none focus:outline-none w-full min-h-[1em]`,
		"data-placeholder": "Heading",
		disabled: !isEditable,
	};

	const dynamicClassName = `${commonContentEditableProps.className} ${finalClassName} ${!isEditable ? "cursor-not-allowed" : ""}`;

	if (link) {
		return (
			<a
				href={link}
				onClick={(e) => e.preventDefault()}
				style={dynamicStyles}
				id={anchor || undefined}
				className={`block no-underline hover:underline ${finalClassName} ${!isEditable ? "cursor-not-allowed" : ""}`}
				title={`Linked to: ${link}`}>
				<ContentEditable {...commonContentEditableProps} tagName={Tag} />
			</a>
		);
	}

	return <ContentEditable {...commonContentEditableProps} tagName={Tag} style={dynamicStyles} id={anchor || undefined} className={dynamicClassName} />;
};

export const HeadingSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
	const {
		level,
		textAlign,
		color,
		fontSize,
		link,
		anchor,
		backgroundColor,
		lineHeight,
		letterSpacing,
		textTransform,
		margin,
		padding,
		className,
		isEditable = true,
	} = block.attributes;

	return (
		<div className='space-y-4'>
			{/* --- Main Settings --- */}
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Settings} size={16} /> Level
				</label>
				<select
					value={level}
					onChange={(e) => onChange({ level: parseInt(e.target.value) })}
					className='w-full p-2 border rounded-md bg-white'>
					<option value='1'>H1</option>
					<option value='2'>H2</option>
					<option value='3'>H3</option>
					<option value='4'>H4</option>
					<option value='5'>H5</option>
					<option value='6'>H6</option>
					<option value='0'>Paragraph</option>
				</select>
			</div>
			<div>
				<label className='block text-sm font-medium text-gray-700 mb-1'>Alignment</label>
				<div className='flex items-center gap-2'>
					{(
						[
							{ icon: AlignLeft, value: "left" },
							{ icon: AlignCenter, value: "center" },
							{ icon: AlignRight, value: "right" },
							{ icon: AlignJustify, value: "justify" },
						] as const
					).map(({ icon: IconComponent, value }) => (
						<button
							key={value}
							onClick={() => onChange({ textAlign: value })}
							className={`p-2 rounded-md transition-colors ${
								textAlign === value ? "bg-blue-100 text-blue-600" : "hover:bg-gray-100"
							}`}>
							<IconComponent size={18} />
						</button>
					))}
				</div>
			</div>

			<hr />

			{/* --- Typography Section --- */}
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Typography</h3>
			<FontSizeControl value={fontSize || "default"} onChange={(newSize) => onChange({ fontSize: newSize })} />
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={ChevronsUpDown} size={16} /> Line Height
				</label>
				<div className='flex items-center gap-2'>
					<input
						type='range'
						min='1'
						max='3'
						step='0.1'
						value={lineHeight || 1.5}
						onChange={(e) => onChange({ lineHeight: parseFloat(e.target.value) })}
						className='w-full'
					/>
					<span className='text-sm text-brand-gray w-10 text-right font-mono'>{lineHeight || 1.5}</span>
				</div>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={MoveVertical} size={16} className='transform rotate-90' /> Letter Spacing
				</label>
				<div className='flex items-center gap-2'>
					<input
						type='range'
						min='-2'
						max='10'
						step='0.1'
						value={letterSpacing || 0}
						onChange={(e) => onChange({ letterSpacing: parseFloat(e.target.value) })}
						className='w-full'
					/>
					<span className='text-sm text-brand-gray w-12 text-right font-mono'>{letterSpacing || 0}px</span>
				</div>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={CaseUpper} size={16} /> Text Transform
				</label>
				<select
					value={textTransform || "none"}
					onChange={(e) => onChange({ textTransform: e.target.value })}
					className='w-full p-2 border rounded-md bg-white'>
					<option value='none'>None</option>
					<option value='uppercase'>UPPERCASE</option>
					<option value='lowercase'>lowercase</option>
					<option value='capitalize'>Capitalize</option>
				</select>
			</div>

			<hr />

			{/* --- Color Section --- */}
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Color</h3>
			<div className='grid grid-cols-2 gap-4'>
				<div>
					<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={Palette} size={16} /> Text
					</label>
					<input
						type='color'
						value={color}
						onChange={(e) => onChange({ color: e.target.value })}
						className='w-full h-10 p-1 border rounded-md'
					/>
				</div>
				<div>
					<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={Palette} size={16} /> Background
					</label>
					<input
						type='color'
						value={backgroundColor || "#ffffff"}
						onChange={(e) => onChange({ backgroundColor: e.target.value })}
						className='w-full h-10 p-1 border rounded-md'
					/>
				</div>
			</div>

			<hr />

			{/* --- Spacing Section --- */}
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Spacing</h3>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>Margin</label>
				<div className='flex items-center gap-2'>
					<input
						type='range'
						min='0'
						max='100'
						value={margin || 0}
						onChange={(e) => onChange({ margin: parseInt(e.target.value, 10) })}
						className='w-full'
					/>
					<span className='text-sm text-brand-gray w-12 text-right font-mono'>{margin || 0}px</span>
				</div>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>Padding</label>
				<div className='flex items-center gap-2'>
					<input
						type='range'
						min='0'
						max='100'
						value={padding || 0}
						onChange={(e) => onChange({ padding: parseInt(e.target.value, 10) })}
						className='w-full'
					/>
					<span className='text-sm text-brand-gray w-12 text-right font-mono'>{padding || 0}px</span>
				</div>
			</div>

			<hr />

			{/* --- Advanced Section --- */}
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Advanced</h3>
			<ToggleControl
				id='content-editable-heading'
				label='Lock Content'
				checked={!isEditable}
				onChange={(checked) => onChange({ isEditable: !checked })}
				icon={Lock}
			/>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={LinkIcon} size={16} /> Link URL
				</label>
				<input
					type='text'
					value={link || ""}
					onChange={(e) => onChange({ link: e.target.value })}
					className='w-full p-2 border rounded-md'
					placeholder='https://example.com'
				/>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Pilcrow} size={16} /> HTML Anchor
				</label>
				<input
					type='text'
					value={anchor || ""}
					onChange={(e) => onChange({ anchor: e.target.value })}
					className='w-full p-2 border rounded-md'
					placeholder='e.g., section-title'
				/>
				<p className='text-xs text-gray-500 mt-1'>Create a unique ID for this block, allowing direct linking.</p>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={CodeIcon} size={16} /> Additional CSS Class(es)
				</label>
				<input
					type='text'
					value={className || ""}
					onChange={(e) => onChange({ className: e.target.value })}
					className='w-full p-2 border rounded-md'
					placeholder='my-custom-class'
				/>
			</div>
		</div>
	);
};
