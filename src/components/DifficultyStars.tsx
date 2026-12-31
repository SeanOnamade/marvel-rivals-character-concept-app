import React from 'react';

interface DifficultyStarsProps {
    difficulty: number;
    onChange?: (difficulty: number) => void; // Makes the stars clickable
}

const DifficultyStars: React.FC<DifficultyStarsProps> = ({ difficulty, onChange }) => {
    return (
        <div className="flex -space-x-1">
            {[1, 2, 3, 4, 5].map((star) => {
                const image = (
                    <img
                        key={star}
                        src="/ui/difficulty-star.png"
                        alt=""
                        className="w-10 h-10 object-contain"
                        style={star <= difficulty ? {} : { filter: 'grayscale(1) brightness(0.5)' }}
                    />
                );
                if (!onChange) return image;

                const label = `Set difficulty to ${star} ${star === 1 ? 'star' : 'stars'}`;
                return (
                    <button
                        key={star}
                        type="button"
                        onClick={() => onChange(star)}
                        aria-label={label}
                        aria-pressed={star === difficulty}
                        title={label}
                        className="hover:scale-110 transition-transform"
                    >
                        {image}
                    </button>
                );
            })}
        </div>
    );
};

export default DifficultyStars;
