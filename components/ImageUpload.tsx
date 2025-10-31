
import React, { useRef } from 'react';
import { UploadIcon } from './icons';

interface ImageUploadProps {
  onImageChange: (file: File) => void;
  imageDataUrl: string | null;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageChange, imageDataUrl }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageChange(file);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div
      className="relative w-full aspect-video border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center text-slate-500 hover:border-sky-400 hover:text-sky-500 transition-all cursor-pointer bg-slate-50"
      onClick={handleClick}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
      />
      {imageDataUrl ? (
        <img src={imageDataUrl} alt="Medicine preview" className="object-contain w-full h-full rounded-lg" />
      ) : (
        <div className="text-center p-4">
          <UploadIcon className="w-12 h-12 mx-auto" />
          <p className="mt-2 font-semibold">Click to upload image</p>
          <p className="text-sm">PNG, JPG, WEBP</p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;