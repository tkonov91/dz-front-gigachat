interface Props {
  images: string[];
  onRemove: (index: number) => void;
}

export function ImagePreview({ images, onRemove }: Props) {
  if (!images.length) return null;
  return (
    <div className="flex gap-2 mb-2">
      {images.map((src, i) => (
        <div key={i} className="relative w-20 h-20">
          <img src={src} className="w-full h-full object-cover rounded" alt="preview" />
          <button
            type="button"
            onClick={() => onRemove(i)}
            className="absolute -top-1 -right-1 bg-red-500 rounded-full w-5 h-5 text-xs text-white"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}