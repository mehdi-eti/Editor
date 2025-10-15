import React, { useState, useEffect } from 'react';
import { BlockEditProps, BlockSettingsProps } from '../types';
import { Palette, Type, Clock } from 'lucide-react';
import Icon from '../components/ui/Icon';

// --- Helper function to calculate time remaining ---
const calculateTimeLeft = (targetDate: string) => {
    const difference = +new Date(targetDate) - +new Date();
    let timeLeft = {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
    };

    if (difference > 0) {
        timeLeft = {
            days: Math.floor(difference / (1000 * 60 * 60 * 24)),
            hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
            minutes: Math.floor((difference / 1000 / 60) % 60),
            seconds: Math.floor((difference / 1000) % 60),
        };
    }

    return timeLeft;
};

// --- Edit Component ---
export const CountdownBlock: React.FC<BlockEditProps> = ({ block }) => {
    const {
        targetDate,
        messageOnCompletion,
        backgroundColor,
        textColor
    } = block.attributes;

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(targetDate));
    const [isFinished, setIsFinished] = useState(false);

    useEffect(() => {
        const timer = setInterval(() => {
            const newTimeLeft = calculateTimeLeft(targetDate);
            setTimeLeft(newTimeLeft);
            if (newTimeLeft.days === 0 && newTimeLeft.hours === 0 && newTimeLeft.minutes === 0 && newTimeLeft.seconds === 0) {
                setIsFinished(true);
                clearInterval(timer);
            }
        }, 1000);
        
        // Initial check
        if (calculateTimeLeft(targetDate).days === 0 && calculateTimeLeft(targetDate).hours === 0 && calculateTimeLeft(targetDate).minutes === 0 && calculateTimeLeft(targetDate).seconds === 0) {
             setIsFinished(true);
        } else {
             setIsFinished(false);
        }


        return () => clearInterval(timer);
    }, [targetDate]);

    const containerStyle: React.CSSProperties = {
        backgroundColor: backgroundColor || '#4f46e5',
        color: textColor || '#ffffff',
    };

    const TimeSegment: React.FC<{ value: number; label: string }> = ({ value, label }) => (
        <div className="flex flex-col items-center">
            <span className="text-4xl md:text-5xl font-bold tracking-tight">{String(value).padStart(2, '0')}</span>
            <span className="text-xs uppercase tracking-wider opacity-75">{label}</span>
        </div>
    );

    return (
        <div style={containerStyle} className="p-6 rounded-lg text-center">
            {isFinished ? (
                <p className="text-2xl font-semibold">{messageOnCompletion}</p>
            ) : (
                <div className="grid grid-cols-4 gap-2 md:gap-4">
                    <TimeSegment value={timeLeft.days} label="Days" />
                    <TimeSegment value={timeLeft.hours} label="Hours" />
                    <TimeSegment value={timeLeft.minutes} label="Minutes" />
                    <TimeSegment value={timeLeft.seconds} label="Seconds" />
                </div>
            )}
        </div>
    );
};

// --- Settings Component ---
export const CountdownSettings: React.FC<BlockSettingsProps> = ({ block, onChange }) => {
    const {
        targetDate,
        messageOnCompletion,
        backgroundColor,
        textColor
    } = block.attributes;

    return (
        <div className="space-y-4">
            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Clock} size={16} /> Target Date & Time
                </label>
                <input
                    type="datetime-local"
                    value={targetDate}
                    onChange={(e) => onChange({ targetDate: e.target.value })}
                    className="w-full p-2 border rounded-md bg-white"
                />
            </div>

            <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                    <Icon icon={Type} size={16} /> Completion Message
                </label>
                <input
                    type="text"
                    value={messageOnCompletion}
                    onChange={(e) => onChange({ messageOnCompletion: e.target.value })}
                    className="w-full p-2 border rounded-md"
                    placeholder="The event has started!"
                />
            </div>

            <hr />

            <h3 className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Styling</h3>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Background Color
                    </label>
                    <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => onChange({ backgroundColor: e.target.value })}
                        className="w-full h-10 p-1 border rounded-md"
                    />
                </div>
                <div>
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                        <Icon icon={Palette} size={16} /> Text Color
                    </label>
                    <input
                        type="color"
                        value={textColor}
                        onChange={(e) => onChange({ textColor: e.target.value })}
                        className="w-full h-10 p-1 border rounded-md"
                    />
                </div>
            </div>
        </div>
    );
};