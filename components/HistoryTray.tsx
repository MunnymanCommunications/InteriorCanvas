/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useEffect } from 'react';
import { SceneState } from '../App';

interface HistoryTrayProps {
    history: SceneState[];
    currentIndex: number;
    onSelect: (index: number) => void;
    onDelete: (index: number) => void;
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

// Memoized component for each history item to avoid re-rendering all images on every change.
const HistoryItem: React.FC<{
    sceneState: SceneState;
    index: number;
    isSelected: boolean;
    onSelect: (index: number) => void;
    onDelete: (index: number) => void;
}> = React.memo(({ sceneState, index, isSelected, onSelect, onDelete }) => {
    const imageUrl = URL.createObjectURL(sceneState.sceneImage);

    useEffect(() => {
        return () => {
            URL.revokeObjectURL(imageUrl);
        };
    }, [imageUrl]);

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent onSelect from firing when deleting
        onDelete(index);
    };

    return (
        <div className="snap-start shrink-0 w-28 h-20 relative">
            <button
                onClick={() => onSelect(index)}
                className={`w-full h-full rounded-md overflow-hidden transition-all duration-200 border-2 ${
                    isSelected ? 'border-blue-500 scale-105 shadow-lg' : 'border-transparent hover:border-blue-300'
                }`}
                aria-label={`Select scene version ${index + 1}`}
            >
                <img src={imageUrl} alt={`Scene history item ${index + 1}`} className="w-full h-full object-cover" />
            </button>
            {/* Don't allow deleting the initial state */}
            {index > 0 && (
                 <button 
                    onClick={handleDelete}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                    aria-label={`Delete scene version ${index + 1}`}
                 >
                    <CloseIcon />
                </button>
            )}
        </div>
    );
});


const HistoryTray: React.FC<HistoryTrayProps> = ({ history, currentIndex, onSelect, onDelete }) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Scroll to the current item whenever it changes
        if (scrollContainerRef.current) {
            const currentItem = scrollContainerRef.current.children[currentIndex];
            currentItem?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }, [currentIndex]);
    
    if (history.length <= 1) {
        return null; // Don't show the tray if there's only the initial state or nothing
    }

    return (
        <div className="w-full max-w-7xl mx-auto my-4 animate-fade-in">
             <h3 className="text-lg font-bold text-zinc-700 mb-2 text-center">History</h3>
            <div
                ref={scrollContainerRef}
                className="flex items-center space-x-4 overflow-x-auto snap-x snap-mandatory py-4 px-4 bg-zinc-100 border border-zinc-200 rounded-lg scrollbar-hide"
            >
                {history.map((sceneState, index) => (
                    <HistoryItem
                        key={`${sceneState.sceneImage.name}-${sceneState.sceneImage.lastModified}`} // A more stable key
                        sceneState={sceneState}
                        index={index}
                        isSelected={index === currentIndex}
                        onSelect={onSelect}
                        onDelete={onDelete}
                    />
                ))}
            </div>
        </div>
    );
};

export default HistoryTray;
