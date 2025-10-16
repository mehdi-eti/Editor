/** @format */

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bold, Italic, Underline, CaseUpper, CaseLower, CaseSensitive } from "lucide-react";

interface FormattingToolbarProps {
	targetRect: DOMRect | null;
}

// Helper to get HTML of current selection, preserving nested formatting
function getSelectionHtml(): string {
	let html = "";
	const sel = window.getSelection();
	if (sel && sel.rangeCount > 0) {
		const range = sel.getRangeAt(0);
		const container = document.createElement("div");
		container.appendChild(range.cloneContents());
		html = container.innerHTML;
	}
	return html;
}

const FormattingToolbar: React.FC<FormattingToolbarProps> = ({ targetRect }) => {
	const [isBold, setIsBold] = useState(false);
	const [isItalic, setIsItalic] = useState(false);
	const [isUnderline, setIsUnderline] = useState(false);
	const [textTransform, setTextTransform] = useState<"none" | "uppercase" | "lowercase" | "capitalize">("none");

	useEffect(() => {
		const updateState = () => {
			// Only query command state if the toolbar is supposed to be visible.
			if (targetRect) {
				setIsBold(document.queryCommandState("bold"));
				setIsItalic(document.queryCommandState("italic"));
				setIsUnderline(document.queryCommandState("underline"));

				const selection = window.getSelection();
				if (selection && !selection.isCollapsed && selection.rangeCount > 0) {
					let parent = selection.getRangeAt(0).commonAncestorContainer;
					if (parent.nodeType === 3) {
						// TEXT_NODE
						parent = parent.parentElement!;
					}

					let currentTransform: typeof textTransform = "none";
					let element = parent as HTMLElement;

					// Traverse up to find a text-transform style, stopping at the contenteditable boundary
					while (element && element.getAttribute("contenteditable") !== "true") {
						if (element.style && element.style.textTransform) {
							const transform = element.style.textTransform;
							if (transform === "uppercase" || transform === "lowercase" || transform === "capitalize") {
								currentTransform = transform;
							}
							break;
						}
						element = element.parentElement!;
					}
					setTextTransform(currentTransform);
				} else {
					setTextTransform("none");
				}
			}
		};

		// We listen to selectionchange to update the button states
		// while the toolbar is visible.
		document.addEventListener("selectionchange", updateState);
		updateState(); // Initial check when component updates with a new targetRect

		return () => document.removeEventListener("selectionchange", updateState);
	}, [targetRect]);

	const style: React.CSSProperties = targetRect
		? {
				position: "fixed",
				top: `${window.scrollY + targetRect.top - 45}px`, // 45px above the selection
				left: `${window.scrollX + targetRect.left + targetRect.width / 2}px`,
				transform: "translateX(-50%)",
		  }
		: { display: "none" };

	const handleFormat = (command: string) => (e: React.MouseEvent) => {
		e.preventDefault();
		document.execCommand(command, false, undefined);
	};

	const handleTransform = (transform: "uppercase" | "lowercase" | "capitalize") => (e: React.MouseEvent) => {
		e.preventDefault();
		const selectedHtml = getSelectionHtml();
		if (selectedHtml) {
			// This method wraps the current selection HTML in a span to apply the style.
			// It preserves nested formatting (like bold/italic) within the transformed text.
			const newHtml = `<span style="text-transform: ${transform};">${selectedHtml}</span>`;
			document.execCommand("insertHTML", false, newHtml);
		}
	};

	const getButtonClass = (isActive: boolean) =>
		`p-2 rounded-md transition-colors ${isActive ? "bg-blue-100 text-blue-600" : "text-gray-600 hover:bg-gray-100"}`;

	return (
		<AnimatePresence>
			{targetRect && (
				<motion.div
					initial={{ opacity: 0, y: 10, scale: 0.95 }}
					animate={{ opacity: 1, y: 0, scale: 1 }}
					exit={{ opacity: 0, y: 10, scale: 0.95 }}
					transition={{ duration: 0.1 }}
					style={style}
					className='bg-white rounded-md shadow-lg border border-gray-200 flex items-center gap-0 p-1 z-20'
					onMouseDown={(e) => e.preventDefault()} // Important to prevent focus loss on click
				>
					<button title='Bold' aria-label='Bold' className={getButtonClass(isBold)} onClick={handleFormat("bold")}>
						<Bold size={16} />
					</button>
					<button title='Italic' aria-label='Italic' className={getButtonClass(isItalic)} onClick={handleFormat("italic")}>
						<Italic size={16} />
					</button>
					<button title='Underline' aria-label='Underline' className={getButtonClass(isUnderline)} onClick={handleFormat("underline")}>
						<Underline size={16} />
					</button>

					<div className='w-px h-5 bg-gray-200 mx-1'></div>

					<button
						title='Uppercase'
						aria-label='Uppercase'
						className={getButtonClass(textTransform === "uppercase")}
						onClick={handleTransform("uppercase")}>
						<CaseUpper size={16} />
					</button>
					<button
						title='Lowercase'
						aria-label='Lowercase'
						className={getButtonClass(textTransform === "lowercase")}
						onClick={handleTransform("lowercase")}>
						<CaseLower size={16} />
					</button>
					<button
						title='Capitalize'
						aria-label='Capitalize'
						className={getButtonClass(textTransform === "capitalize")}
						onClick={handleTransform("capitalize")}>
						<CaseSensitive size={16} />
					</button>
				</motion.div>
			)}
		</AnimatePresence>
	);
};

export default FormattingToolbar;
