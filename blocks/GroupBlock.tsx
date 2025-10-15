/** @format */

import React from "react";
import { v4 as uuidv4 } from "uuid";
import { Block, BlockEditProps, BlockSettingsProps } from "../types";
import BlockWrapper from "../components/editor/BlockWrapper";
import { blockRegistry } from "./index";
import {
	AlignCenter,
	AlignHorizontalJustifyEnd,
	AlignHorizontalJustifyStart,
	AlignVerticalJustifyEnd,
	AlignVerticalJustifyStart,
	ArrowRightLeft,
	Baseline,
	BoxSelect,
	Columns,
	CornerDownLeft,
	Palette,
	PlusCircle,
	Rows,
	StretchHorizontal,
	WrapText,
	Layers,
	Maximize,
	Frame,
	Radius,
	Grid,
	Layout,
	Smartphone,
	Image as ImageIcon,
	Pilcrow,
	Code,
	CaseSensitive,
	Repeat,
	Text,
	ChevronsUpDown,
	MoveVertical,
} from "lucide-react";
import Icon from "../components/ui/Icon";
import ToggleControl from "../components/ui/ToggleControl";
import FontSizeControl from "../components/sidebar/FontSizeControl";

const SHADOW_CLASSES: Record<string, string> = {
	none: "",
	sm: "shadow-sm",
	md: "shadow-md",
	lg: "shadow-lg",
	xl: "shadow-xl",
};

const MAX_WIDTH_MAP: Record<string, string> = {
	none: "none",
	sm: "480px",
	md: "768px",
	lg: "1024px",
	xl: "1280px",
};

// --- Edit Component ---
export const GroupBlock: React.FC<BlockEditProps> = ({ block, onChange }) => {
	const {
		innerBlocks = [],
		// Layout
		layoutType = "flow",
		stackBreakpoint = "md",
		// Flex
		flexDirection = "row",
		justifyContent = "flex-start",
		alignItems = "stretch",
		flexWrap = "nowrap",
		gap = 16,
		// Grid
		gridColumns = 3,
		// Design
		backgroundType = "color",
		backgroundColor = "transparent",
		gradient = "",
		backgroundImageUrl = "",
		backgroundFocalPoint = { x: 0.5, y: 0.5 },
		backgroundSize = "cover",
		backgroundRepeat = "no-repeat",
		padding = 16,
		margin = 0,
		borderColor = "transparent",
		borderWidth = 0,
		borderRadius = 0,
		boxShadow = "none",
		maxWidth = "none",
		// Typography
		textColor = "",
		fontSize,
		// Advanced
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

	// --- Build dynamic classes and styles ---
	const getFontSizeStyle = (): React.CSSProperties => {
		if (!fontSize || fontSize === "default") return {};
		const sizeMap: Record<string, string> = { small: "0.9em", large: "1.1em" };
		return { fontSize: sizeMap[fontSize] || fontSize };
	};

	const containerStyle: React.CSSProperties = {
		padding: `${padding}px`,
		margin: `${margin}px auto`,
		maxWidth: MAX_WIDTH_MAP[maxWidth] || "none",
		color: textColor || undefined,
		...getFontSizeStyle(),
	};

	// Background styles
	if (backgroundType === "image" && backgroundImageUrl) {
		containerStyle.backgroundImage = `url('${backgroundImageUrl}')`;
		containerStyle.backgroundPosition = `${backgroundFocalPoint.x * 100}% ${backgroundFocalPoint.y * 100}%`;
		containerStyle.backgroundSize = backgroundSize;
		containerStyle.backgroundRepeat = backgroundRepeat;
	} else if (backgroundType === "gradient" && gradient) {
		containerStyle.backgroundImage = gradient;
	} else {
		containerStyle.backgroundColor = backgroundColor;
	}

	// Border styles
	if (borderWidth > 0) {
		containerStyle.borderWidth = `${borderWidth}px`;
		containerStyle.borderStyle = "solid";
		containerStyle.borderColor = borderColor;
	}
	if (borderRadius > 0) containerStyle.borderRadius = `${borderRadius}px`;

	// Layout-specific styles
	let containerClasses = ["wp-block-group", "transition-colors", "w-full", SHADOW_CLASSES[boxShadow] || "", className || ""];

	if (layoutType === "flex") {
		containerClasses.push("flex");
		const responsivePrefix = stackBreakpoint;
		if (stackBreakpoint === "never") {
			containerClasses.push(flexDirection === "row" ? "flex-row" : "flex-col");
		} else {
			containerClasses.push(flexDirection === "row" ? `flex-col ${responsivePrefix}:flex-row` : "flex-col");
		}

		const justifyMap: Record<string, string> = {
			"flex-start": "justify-start",
			center: "justify-center",
			"flex-end": "justify-end",
			"space-between": "justify-between",
		};
		const alignMap: Record<string, string> = {
			"flex-start": "items-start",
			center: "items-center",
			"flex-end": "items-end",
			stretch: "items-stretch",
			baseline: "items-baseline",
		};
		containerClasses.push(justifyMap[justifyContent] || "justify-start");
		containerClasses.push(alignMap[alignItems] || "items-stretch");
		containerClasses.push(flexWrap === "wrap" ? "flex-wrap" : "flex-nowrap");
		containerStyle.gap = `${gap}px`;
	} else if (layoutType === "grid") {
		containerClasses.push("grid");
		const responsivePrefix = stackBreakpoint;
		if (stackBreakpoint === "never") {
			containerStyle.gridTemplateColumns = `repeat(${gridColumns}, 1fr)`;
		} else {
			// To make dynamic responsive grid cols work with Tailwind CDN, we must use inline styles or define specific classes in CSS.
			// Here, we'll use a CSS-like approach by generating classes and assume the JIT CDN can pick them up.
			containerClasses.push(`grid-cols-1 ${responsivePrefix}:grid-cols-${gridColumns}`);
		}
		containerStyle.gap = `${gap}px`;
	} else {
		// flow layout
		containerClasses.push("space-y-4");
	}

	if (borderWidth === 0) {
		containerClasses.push("border-2 border-dashed border-transparent hover:border-gray-200");
	}

	return (
		<div id={anchor || undefined} style={containerStyle} className={containerClasses.join(" ")}>
			{(innerBlocks || []).map((innerBlock: Block) => (
				<BlockWrapper
					key={innerBlock.id}
					block={innerBlock}
					onRemove={() => handleRemoveInnerBlock(innerBlock.id)}
					onDuplicate={() => handleDuplicateInnerBlock(innerBlock.id)}
				/>
			))}
			<button
				onClick={() => handleAddInnerBlock("core/paragraph")}
				className='w-full flex items-center justify-center gap-2 p-2 mt-2 border-2 border-dashed rounded-md text-sm text-gray-500 hover:bg-gray-100 hover:border-gray-400 transition'
				aria-label='Add block to group'>
				<PlusCircle size={16} /> Add Block
			</button>
		</div>
	);
};

// --- Settings Component ---
export const GroupSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
	const {
		layoutType,
		stackBreakpoint,
		flexDirection,
		justifyContent,
		alignItems,
		flexWrap,
		gap,
		gridColumns,
		backgroundType,
		backgroundColor,
		gradient,
		backgroundImageUrl,
		backgroundFocalPoint,
		backgroundSize,
		backgroundRepeat,
		padding,
		margin,
		borderColor,
		borderWidth,
		borderRadius,
		boxShadow,
		maxWidth,
		textColor,
		fontSize,
		anchor,
		className,
	} = block.attributes;

	const FLEX_JUSTIFY_OPTIONS = [
		{ value: "flex-start", label: "Start", icon: AlignHorizontalJustifyStart },
		{ value: "center", label: "Center", icon: AlignCenter },
		{ value: "flex-end", label: "End", icon: AlignHorizontalJustifyEnd },
		{ value: "space-between", label: "Space Between", icon: ArrowRightLeft },
	];
	const FLEX_ALIGN_OPTIONS = [
		{ value: "flex-start", label: "Start", icon: AlignVerticalJustifyStart },
		{ value: "center", label: "Center", icon: AlignCenter },
		{ value: "flex-end", label: "End", icon: AlignVerticalJustifyEnd },
		{ value: "stretch", label: "Stretch", icon: StretchHorizontal },
		{ value: "baseline", label: "Baseline", icon: Baseline },
	];
	const BREAKPOINT_OPTIONS = [
		{ value: "never", label: "Never" },
		{ value: "md", label: "Tablet" },
		{ value: "lg", label: "Desktop" },
	];

	return (
		<div className='space-y-4'>
			{/* --- Layout Section --- */}
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Layout</h3>
			<div>
				<label className='block text-sm font-medium text-gray-700 mb-2'>Layout Type</label>
				<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
					<button
						onClick={() => onChange({ layoutType: "flow" })}
						className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
							layoutType === "flow" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Columns size={16} /> Flow
					</button>
					<button
						onClick={() => onChange({ layoutType: "flex" })}
						className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
							layoutType === "flex" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Layout size={16} /> Flex
					</button>
					<button
						onClick={() => onChange({ layoutType: "grid" })}
						className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
							layoutType === "grid" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						<Grid size={16} /> Grid
					</button>
				</div>
			</div>

			{layoutType === "flex" && (
				<div className='space-y-4 p-3 border rounded-md bg-gray-50/50'>
					<h4 className='text-xs font-semibold uppercase text-gray-500'>Flexbox Controls</h4>
					<div>
						<label className='block text-sm font-medium text-gray-700 mb-2'>Direction</label>
						<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
							<button
								onClick={() => onChange({ flexDirection: "row" })}
								className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
									flexDirection === "row" ? "bg-white shadow-sm text-brand-blue" : "hover:bg-gray-200"
								}`}>
								<Rows size={16} /> Horizontal
							</button>
							<button
								onClick={() => onChange({ flexDirection: "column" })}
								className={`flex-1 p-2 rounded-md flex items-center justify-center gap-2 text-sm ${
									flexDirection === "column" ? "bg-white shadow-sm text-brand-blue" : "hover:bg-gray-200"
								}`}>
								<Columns size={16} /> Vertical
							</button>
						</div>
					</div>
					<div>
						<label className='block text-sm font-medium text-gray-700 mb-1'>Justification</label>
						<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
							{FLEX_JUSTIFY_OPTIONS.map(({ value, icon: IconComponent, label }) => (
								<button
									key={value}
									title={label}
									onClick={() => onChange({ justifyContent: value })}
									className={`flex-1 p-2 rounded-md flex justify-center ${
										justifyContent === value ? "bg-white shadow-sm text-brand-blue" : "hover:bg-gray-200"
									}`}>
									<IconComponent size={18} />
								</button>
							))}
						</div>
					</div>
					<div>
						<label className='block text-sm font-medium text-gray-700 mb-1'>Alignment</label>
						<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
							{FLEX_ALIGN_OPTIONS.map(({ value, icon: IconComponent, label }) => (
								<button
									key={value}
									title={label}
									onClick={() => onChange({ alignItems: value })}
									className={`flex-1 p-2 rounded-md flex justify-center ${
										alignItems === value ? "bg-white shadow-sm text-brand-blue" : "hover:bg-gray-200"
									}`}>
									<IconComponent size={18} />
								</button>
							))}
						</div>
					</div>
					<ToggleControl
						id='flex-wrap'
						label='Wrap to multiple lines'
						checked={flexWrap === "wrap"}
						onChange={(checked) => onChange({ flexWrap: checked ? "wrap" : "nowrap" })}
						icon={WrapText}
					/>
				</div>
			)}

			{layoutType === "grid" && (
				<div className='p-3 border rounded-md bg-gray-50/50'>
					<h4 className='text-xs font-semibold uppercase text-gray-500 mb-2'>Grid Controls</h4>
					<div>
						<label htmlFor='grid-cols' className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
							<Icon icon={Grid} size={16} /> Columns
						</label>
						<input
							id='grid-cols'
							type='range'
							min='1'
							max='6'
							value={gridColumns}
							onChange={(e) => onChange({ gridColumns: parseInt(e.target.value, 10) })}
							className='w-full'
						/>
						<div className='text-center text-sm text-gray-500'>{gridColumns}</div>
					</div>
				</div>
			)}

			{(layoutType === "flex" || layoutType === "grid") && (
				<div>
					<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-2'>
						<Icon icon={Smartphone} size={16} /> Stacking Breakpoint
					</label>
					<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
						{BREAKPOINT_OPTIONS.map(({ value, label }) => (
							<button
								key={value}
								onClick={() => onChange({ stackBreakpoint: value })}
								className={`flex-1 p-2 rounded-md text-sm ${
									stackBreakpoint === value ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
								}`}>
								{label}
							</button>
						))}
					</div>
				</div>
			)}

			<hr />

			{/* --- Design Section --- */}
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Design</h3>
			<div className='p-3 border rounded-md space-y-3 bg-gray-50/50'>
				<h4 className='text-sm font-semibold text-gray-800 -mb-1'>Background</h4>
				<div className='flex items-center gap-1 bg-gray-100 p-1 rounded-md'>
					<button
						onClick={() => onChange({ backgroundType: "color" })}
						className={`flex-1 p-2 rounded text-sm ${
							backgroundType === "color" ? "bg-white shadow-sm text-brand-blue font-semibold" : "hover:bg-gray-200"
						}`}>
						Solid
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
						className='w-full p-2 border rounded-md text-sm font-mono'
					/>
				)}
				{backgroundType === "image" && (
					<div className='space-y-2'>
						<input
							type='text'
							value={backgroundImageUrl}
							onChange={(e) => onChange({ backgroundImageUrl: e.target.value })}
							className='w-full p-2 border rounded-md'
							placeholder='Image URL...'
						/>
						<div>
							<label className='text-xs font-medium text-gray-500'>Focal Point</label>
							<div className='flex gap-2'>
								<input
									type='range'
									min='0'
									max='1'
									step='0.01'
									value={backgroundFocalPoint.x}
									onChange={(e) =>
										onChange({ backgroundFocalPoint: { ...backgroundFocalPoint, x: parseFloat(e.target.value) } })
									}
									className='w-full'
								/>
								<input
									type='range'
									min='0'
									max='1'
									step='0.01'
									value={backgroundFocalPoint.y}
									onChange={(e) =>
										onChange({ backgroundFocalPoint: { ...backgroundFocalPoint, y: parseFloat(e.target.value) } })
									}
									className='w-full'
								/>
							</div>
						</div>
						<div className='flex gap-2'>
							<select
								value={backgroundSize}
								onChange={(e) => onChange({ backgroundSize: e.target.value })}
								className='w-full p-2 border rounded-md bg-white text-sm'>
								<option value='cover'>Cover</option>
								<option value='contain'>Contain</option>
								<option value='auto'>Auto</option>
							</select>
							<select
								value={backgroundRepeat}
								onChange={(e) => onChange({ backgroundRepeat: e.target.value })}
								className='w-full p-2 border rounded-md bg-white text-sm'>
								<option value='no-repeat'>No Repeat</option>
								<option value='repeat'>Repeat</option>
								<option value='repeat-x'>Repeat X</option>
								<option value='repeat-y'>Repeat Y</option>
							</select>
						</div>
					</div>
				)}
			</div>

			<div className='space-y-3'>
				<div>
					<label htmlFor='group-padding' className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={CornerDownLeft} size={16} /> Padding
					</label>
					<input
						id='group-padding'
						type='range'
						min='0'
						max='64'
						value={padding}
						onChange={(e) => onChange({ padding: parseInt(e.target.value, 10) })}
						className='w-full'
					/>
					<div className='text-center text-sm text-gray-500'>{padding}px</div>
				</div>
				<div>
					<label htmlFor='group-margin' className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={MoveVertical} size={16} /> Margin
					</label>
					<input
						id='group-margin'
						type='range'
						min='0'
						max='64'
						value={margin}
						onChange={(e) => onChange({ margin: parseInt(e.target.value, 10) })}
						className='w-full'
					/>
					<div className='text-center text-sm text-gray-500'>{margin}px</div>
				</div>
				<div>
					<label htmlFor='group-gap' className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={StretchHorizontal} size={16} /> Gap
					</label>
					<input
						id='group-gap'
						type='range'
						min='0'
						max='64'
						value={gap}
						onChange={(e) => onChange({ gap: parseInt(e.target.value, 10) })}
						className='w-full'
					/>
					<div className='text-center text-sm text-gray-500'>{gap}px</div>
				</div>
				<div>
					<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={Maximize} size={16} /> Max Width
					</label>
					<select
						value={maxWidth}
						onChange={(e) => onChange({ maxWidth: e.target.value })}
						className='w-full p-2 border rounded-md bg-white'>
						<option value='none'>None</option>
						<option value='sm'>Small</option>
						<option value='md'>Medium</option>
						<option value='lg'>Large</option>
						<option value='xl'>Extra Large</option>
					</select>
				</div>
				<div>
					<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
						<Icon icon={Layers} size={16} /> Shadow
					</label>
					<select
						value={boxShadow}
						onChange={(e) => onChange({ boxShadow: e.target.value })}
						className='w-full p-2 border rounded-md bg-white'>
						<option value='none'>None</option>
						<option value='sm'>Small</option>
						<option value='md'>Medium</option>
						<option value='lg'>Large</option>
						<option value='xl'>Extra Large</option>
					</select>
				</div>
			</div>

			<div className='p-3 border rounded-md space-y-3 bg-gray-50/50'>
				<h4 className='flex items-center gap-2 text-sm font-medium text-gray-700'>
					<Icon icon={Frame} size={16} /> Border
				</h4>
				<div>
					<label className='flex items-center gap-2 text-xs font-medium text-gray-700 mb-1'>
						<Icon icon={Palette} size={14} /> Color
					</label>
					<input
						type='color'
						value={borderColor}
						onChange={(e) => onChange({ borderColor: e.target.value })}
						className='w-full h-10 p-1 border rounded-md'
					/>
				</div>
				<div>
					<label className='flex items-center gap-2 text-xs font-medium text-gray-700 mb-1'>
						<Icon icon={StretchHorizontal} size={14} /> Width
					</label>
					<div className='flex items-center gap-2'>
						<input
							type='range'
							min='0'
							max='12'
							value={borderWidth}
							onChange={(e) => onChange({ borderWidth: parseInt(e.target.value, 10) })}
							className='w-full'
						/>
						<span className='text-sm text-brand-gray w-12 text-right font-mono'>{borderWidth}px</span>
					</div>
				</div>
				<div>
					<label className='flex items-center gap-2 text-xs font-medium text-gray-700 mb-1'>
						<Icon icon={Radius} size={14} /> Radius
					</label>
					<div className='flex items-center gap-2'>
						<input
							type='range'
							min='0'
							max='32'
							value={borderRadius}
							onChange={(e) => onChange({ borderRadius: parseInt(e.target.value, 10) })}
							className='w-full'
						/>
						<span className='text-sm text-brand-gray w-12 text-right font-mono'>{borderRadius}px</span>
					</div>
				</div>
			</div>

			<hr />

			{/* --- Typography Section --- */}
			<h3 className='text-xs font-semibold uppercase text-gray-500 tracking-wider'>Typography</h3>
			<div>
				<label className='flex items-center gap-2 text-sm font-medium text-gray-700 mb-1'>
					<Icon icon={Palette} size={16} /> Text Color
				</label>
				<input
					type='color'
					value={textColor}
					onChange={(e) => onChange({ textColor: e.target.value })}
					className='w-full h-10 p-1 border rounded-md'
				/>
				<p className='text-xs text-gray-500 mt-1'>Applies to all inner blocks unless overridden.</p>
			</div>
			<FontSizeControl value={fontSize || "default"} onChange={(newSize) => onChange({ fontSize: newSize })} />

			<hr />
			{/* --- Advanced Section --- */}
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
					placeholder='e.g., my-section'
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
