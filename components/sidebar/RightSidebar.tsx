import React, { useState, useEffect } from 'react';
import useEditorStore from '../../store/editorStore';
import InspectorPanel from './InspectorPanel';
import PageSettingsSidebar from './PageSettingsSidebar';
import { Settings, FileText } from 'lucide-react';
import Icon from '../ui/Icon';

const RightSidebar: React.FC = () => {
    const selectedBlockId = useEditorStore(state => state.present.selectedBlockId);
    // Default to 'Block' tab if a block is selected, otherwise 'Page'
    const [activeTab, setActiveTab] = useState<'page' | 'block'>(selectedBlockId ? 'block' : 'page');

    useEffect(() => {
        if (selectedBlockId) {
            setActiveTab('block');
        }
    }, [selectedBlockId]);

    const TabButton: React.FC<{ tab: 'page' | 'block', label: string, icon: React.ElementType, disabled?: boolean }> = ({ tab, label, icon: IconComponent, disabled }) => (
        <button
            onClick={() => !disabled && setActiveTab(tab)}
            disabled={disabled}
            className={`flex-1 p-3 flex items-center justify-center gap-2 text-sm font-medium border-b-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                activeTab === tab 
                ? 'border-brand-blue text-brand-blue' 
                : 'border-transparent text-brand-gray hover:text-brand-dark'
            }`}
        >
            <Icon icon={IconComponent} size={16} />
            {label}
        </button>
    );

    return (
        <div className="flex flex-col h-full">
            <div className="flex border-b flex-shrink-0">
                <TabButton tab="page" label="Page" icon={FileText} />
                <TabButton tab="block" label="Block" icon={Settings} disabled={!selectedBlockId} />
            </div>
            <div className="flex-grow overflow-y-auto">
                {activeTab === 'page' && <PageSettingsSidebar />}
                {activeTab === 'block' && selectedBlockId && <InspectorPanel />}
                {activeTab === 'block' && !selectedBlockId && (
                     <div className="p-4 text-center text-gray-500">
                        <p>Select a block to see its settings.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RightSidebar;
