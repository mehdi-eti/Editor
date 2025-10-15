/** @format */

import React from "react";
import { v4 as uuidv4 } from "uuid";
import { motion } from "framer-motion";

import { Block, BlockEditProps, BlockSettingsProps } from "@/types";
import BlockWrapper from "@/components/editor/BlockWrapper";
import { blockRegistry } from "./index";
import {
	PlusCircle,
	Pin,
	Layers,
	StretchVertical,
	CornerDownLeft,
	AlignCenter,
	AlignHorizontalJustifyStart,
	AlignHorizontalJustifyEnd,
	ArrowRightLeft,
	Pilcrow,
	Code,
	Type,
	Maximize,
	Minimize,
} from "lucide-react";
import Icon from "@/components/ui/Icon";
import ToggleControl from "@/components/ui/ToggleControl";

const SHADOW_CLASSES: Record<string, string> = {
	none: "",
	sm: "shadow-sm",
	md: "shadow-md",
	lg: "shadow-lg",
	xl: "shadow-xl",
};

const PADDING_Y_MAP: Record<string, string> = {
	small: "py-2",
	medium: "py-4",
	large: "py-8",
};

// --- Edit Component ---
export const HeaderBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
	const {
		innerBlocks = [],
		isSticky = false,
		backgroundType = "color",
		backgroundColor = "#FFFFFF",
		gradient = "",
		imageUrl = "",
		textColor,
		horizontalPadding = 24,
		verticalPadding = "medium",
		boxShadow = "md",
		alignment = "space-between",
		containerWidth = "boxed",
		style,
		anchor,
		className,
	} = block.attributes;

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
		const blockIndex = currentInnerBlocks.findIndex((b) => b.id === blockId);
		if (blockIndex !== -1) {
			const newBlocks = [...currentInnerBlocks];
			newBlocks.splice(blockIndex + 1, 0, { ...newBlocks[blockIndex], id: uuidv4() });
			updateInnerBlocks(newBlocks);
		}
	};

	const blockConfig = blockRegistry[block.type];
	const styleClassName = blockConfig.styles?.find((s) => s.name === style)?.className || "";

	const justifyMap: Record<string, string> = {
		"flex-start": "justify-start",
		center: "justify-center",
		"flex-end": "justify-end",
		"space-between": "justify-between",
	};

	const headerClasses = [
		"wp-block-custom-header w-full",
		isSticky ? "is-sticky" : "",
		SHADOW_CLASSES[boxShadow] || "",
		PADDING_Y_MAP[verticalPadding] || "py-4",
		style ? "" : className || "", // Don't apply custom class if a style is selected
	]
		.join(" ")
		.trim();

	const finalClassName = `${headerClasses} ${styleClassName}`.trim();

	const headerStyle: React.CSSProperties = {
		color: textColor,
		paddingLeft: `${horizontalPadding}px`,
		paddingRight: `${horizontalPadding}px`,
	};

	if (!styleClassName) {
		// Only apply inline background if no style variant is active
		if (backgroundType === "image" && imageUrl) {
			headerStyle.backgroundImage = `url('${imageUrl}')`;
			headerStyle.backgroundSize = "cover";
			headerStyle.backgroundPosition = "center";
		} else if (backgroundType === "gradient" && gradient) {
			headerStyle.backgroundImage = gradient;
		} else {
			headerStyle.backgroundColor = backgroundColor;
		}
	}

	const contentClasses = [
		"w-full h-full flex items-center gap-4",
		justifyMap[alignment] || "justify-between",
		containerWidth === "boxed" ? "max-w-7xl mx-auto" : "",
	].join(" ");

	return (
		<motion.header id={anchor || undefined} className={finalClassName} style={headerStyle} layout transition={{ duration: 0.2 }}>
			<div className={contentClasses}>
				{(innerBlocks || []).length > 0 ? (
					(innerBlocks || []).map((innerBlock: Block) => (
						<BlockWrapper
							key={innerBlock.id}
							block={innerBlock}
							onRemove={() => handleRemoveInnerBlock(innerBlock.id)}
							onDuplicate={() => handleDuplicateInnerBlock(innerBlock.id)}
						/>
					))
				) : (
					<button
						onClick={() => handleAddInnerBlock("core/paragraph")}
						className='w-full flex items-center justify-center gap-2 p-2 border-2 border-dashed rounded-md text-sm text-gray-500 hover:bg-gray-100 hover:border-gray-400 transition'>
						<PlusCircle size={16} /> Add Blocks (e.g., Logo, Navigation)
					</button>
				)}
			</div>
		</motion.header>
	);
};

// --- Settings Component ---
export const HeaderSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
	const {
		isSticky,
		backgroundType,
		backgroundColor,
		gradient,
		imageUrl,
		textColor,
		horizontalPadding,
		verticalPadding,
		boxShadow,
		alignment,
		containerWidth,
		anchor,
		className,
	} = block.attributes;

	const ALIGNMENT_OPTIONS = [
		{ value: "flex-start", label: "Left", icon: AlignHorizontalJustifyStart },
		{ value: "center", label: "Center", icon: AlignCenter },
		{ value: "flex-end", label: "Right", icon: AlignHorizontalJustifyEnd },
		{ value: "space-between", label: "Space Between", icon: ArrowRightLeft },
	];

	return (
		<div className='space-y-4'>
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Layout</h3>
			<ToggleControl id='sticky-header' label='Sticky Header' checked={isSticky} onChange={(c) => onChange({ isSticky: c })} icon={Pin} />

			<div>
				<label className='block text-sm font-medium text-gray-700 mb-1'>Container Width</label>
				<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
					<button
						onClick={() => onChange({ containerWidth: "boxed" })}
						className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
							containerWidth === "boxed" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Minimize size={16} /> Boxed
					</button>
					<button
						onClick={() => onChange({ containerWidth: "full" })}
						className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
							containerWidth === "full" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Maximize size={16} /> Full
					</button>
				</div>
			</div>

			<div>
				<label className='block text-sm font-medium text-gray-700 mb-1'>Content Alignment</label>
				<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
					{ALIGNMENT_OPTIONS.map(({ value, icon: IconComponent, label }) => (
						<button
							key={value}
							title={label}
							onClick={() => onChange({ alignment: value })}
							className={`flex-1 p-2 rounded-md flex justify-center ${
								alignment === value ? "bg-white shadow-sm text-brand-blue" : "hover:bg-gray-200"
							}`}>
							<IconComponent size={18} />
						</button>
					))}
				</div>
			</div>

			<hr />
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Design</h3>

			<div className='p-3 border rounded-md space-y-3 bg-gray-50/50'>
				<h4 className='text-sm font-semibold text-gray-800 -mb-1'>Background</h4>
				<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
					<button
						onClick={() => onChange({ backgroundType: "color" })}
						className={`flex-1 p-2 rounded text-sm ${
							backgroundType === "color" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						Color
					</button>
					<button
						onClick={() => onChange({ backgroundType: "gradient" })}
						className={`flex-1 p-2 rounded text-sm ${
							backgroundType === "gradient" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						Gradient
					</button>
					<button
						onClick={() => onChange({ backgroundType: "image" })}
						className={`flex-1 p-2 rounded text-sm ${
							backgroundType === "image" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						Image
					</button>
				</div>
				{backgroundType === "color" && (
					<input
						type='color'
						value={backgroundColor}
						onChange={(e) => onChange({ backgroundColor: e.target.value })}
						className='w-full h-10 p-1 border rounded-md'
					/>
				)}
				{backgroundType === "gradient" && (
					<input
						type='text'
						value={gradient}
						onChange={(e) => onChange({ gradient: e.target.value })}
						placeholder='e.g., linear-gradient(...)'
						className='w-full p-2 border rounded-md text-sm font-mono'
					/>
				)}
				{backgroundType === "image" && (
					<input
						type='text'
						value={imageUrl}
						onChange={(e) => onChange({ imageUrl: e.target.value })}
						placeholder='Image URL...'
						className='w-full p-2 border rounded-md'
					/>
				)}
			</div>

			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Type} size={16} /> Text Color
				</label>
				<input
					type='color'
					value={textColor || "#1E293B"}
					onChange={(e) => onChange({ textColor: e.target.value })}
					className='w-full h-10 p-1 border rounded-md'
				/>
			</div>

			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={StretchVertical} size={16} /> Vertical Padding
				</label>
				<select
					value={verticalPadding || "medium"}
					onChange={(e) => onChange({ verticalPadding: e.target.value })}
					className='w-full p-2 border rounded-md bg-white'>
					<option value='small'>Small</option>
					<option value='medium'>Medium</option>
					<option value='large'>Large</option>
				</select>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={CornerDownLeft} size={16} /> Horizontal Padding
				</label>
				<input
					type='range'
					min='0'
					max='64'
					value={horizontalPadding || 24}
					onChange={(e) => onChange({ horizontalPadding: parseInt(e.target.value, 10) })}
					className='w-full'
				/>
				<div className='text-center text-sm text-gray-500'>{horizontalPadding || 24}px</div>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Layers} size={16} /> Shadow
				</label>
				<select value={boxShadow} onChange={(e) => onChange({ boxShadow: e.target.value })} className='w-full p-2 border rounded-md bg-white'>
					<option value='none'>None</option>
					<option value='sm'>Small</option>
					<option value='md'>Medium</option>
					<option value='lg'>Large</option>
					<option value='xl'>Extra Large</option>
				</select>
			</div>
			<hr />
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Advanced</h3>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Pilcrow} size={16} /> HTML Anchor
				</label>
				<input
					type='text'
					value={anchor || ""}
					onChange={(e) => onChange({ anchor: e.target.value })}
					className='w-full p-2 border rounded-md'
					placeholder='e.g., site-header'
				/>
			</div>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Code} size={16} /> Additional CSS Class(es)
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
