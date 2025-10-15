import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bold, Italic, Underline } from 'lucide-react';

interface FormattingToolbarProps {
  targetRect: DOMRect | null;
}

const FormattingToolbar: React.FC<FormattingToolbarProps> = ({ targetRect }) => {
    const [isBold, setIsBold] = useState(false);
    const [isItalic, setIsItalic] = useState(false);
    const [isUnderline, setIsUnderline] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const updateState = () => {
            if (targetRect) {
                setIsBold(document.queryCommandState('bold'));
                setIsItalic(document.queryCommandState('italic'));
                setIsUnderline(document.queryCommandState('underline'));
            }
        };

        // Delay visibility to prevent flickering
        if (targetRect) {
            setIsVisible(true);
        } else {
            setIsVisible(false);
        }

        document.addEventListener('selectionchange', updateState);
        updateState(); // Initial check
        return () => document.removeEventListener('selectionchange', updateState);
    }, [targetRect]);


    const style: React.CSSProperties = targetRect ? {
        position: 'fixed',
        top: `${window.scrollY + targetRect.top - 45}px`, // 45px above the selection
        left: `${window.scrollX + targetRect.left + targetRect.width / 2}px`,
        transform: 'translateX(-50%)',
    } : { display: 'none' };

    const handleFormat = (command: string) => (e: React.MouseEvent) => {
        e.preventDefault();
        document.execCommand(command, false, undefined);
    };
    
    const getButtonClass = (isActive: boolean) =>
        `p-2 rounded-md transition-colors ${
            isActive ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
        }`;

    return (
        <AnimatePresence>
            {isVisible && targetRect && (
                 <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.1 }}
                    style={style}
                    className="bg-white rounded-md shadow-lg border border-gray-200 flex items-center gap-0 p-1 z-20"
                    onMouseDown={(e) => e.preventDefault()} // Important to prevent focus loss on click
                >
                    <button title="Bold" aria-label="Bold" className={getButtonClass(isBold)} onClick={handleFormat('bold')}>
                        <Bold size={16} />
                    </button>
                    <button title="Italic" aria-label="Italic" className={getButtonClass(isItalic)} onClick={handleFormat('italic')}>
                        <Italic size={16} />
                    </button>
                    <button title="Underline" aria-label="Underline" className={getButtonClass(isUnderline)} onClick={handleFormat('underline')}>
                        <Underline size={16} />
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default FormattingToolbar;