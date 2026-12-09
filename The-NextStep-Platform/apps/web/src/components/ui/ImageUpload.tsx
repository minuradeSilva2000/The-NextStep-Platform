'use client';

import { useState, useRef } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import { Button } from './Button';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  onUpload: (file: File) => Promise<{ url: string }>;
  label?: string;
  helperText?: string;
  error?: string;
  aspectRatio?: 'square' | '16/9' | '4/3' | 'auto';
  disabled?: boolean;
}

const aspectRatioClasses = {
  square: 'aspect-square',
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  auto: '',
};

export function ImageUpload({
  value,
  onChange,
  onUpload,
  label,
  helperText,
  error,
  aspectRatio = '16/9',
  disabled = false,
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | undefined>(value);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setIsUploading(true);
    try {
      const result = await onUpload(file);
      onChange(result.url);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Failed to upload image');
      setPreview(undefined);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    if (disabled) return;
    setPreview(undefined);
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      {label && (
        <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">{label}</label>
      )}

      <div className="space-y-3">
        {/* Preview or Upload Area */}
        {preview ? (
          <div
            className={`relative overflow-hidden rounded-lg border-2 border-[var(--border)] ${aspectRatioClasses[aspectRatio]}`}
          >
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            {!disabled && (
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-slate-950/40 opacity-0 transition-opacity hover:opacity-100">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  icon={<X className="w-4 h-4" />}
                  onClick={handleRemove}
                >
                  Remove
                </Button>
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  Change
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            onClick={() => {
              if (!disabled && !isUploading) {
                fileInputRef.current?.click();
              }
            }}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !disabled && !isUploading) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`rounded-lg border-2 border-dashed border-[var(--border)] transition-colors ${
              disabled
                ? 'cursor-not-allowed opacity-50'
                : 'cursor-pointer hover:border-[var(--primary)]'
            } ${aspectRatioClasses[aspectRatio]}`}
          >
            <div className="flex flex-col items-center justify-center h-full p-6 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-muted)]">
                <ImageIcon className="w-6 h-6 text-[var(--muted-foreground)]" />
              </div>
              <p className="mb-1 text-sm font-medium text-[var(--foreground)]">
                {isUploading ? 'Uploading...' : 'Click to upload'}
              </p>
              <p className="text-xs text-[var(--muted-foreground)]">PNG, JPG or GIF (max. 5MB)</p>
            </div>
          </div>
        )}

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          aria-label={label || 'Upload image'}
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled || isUploading}
        />

        {/* Helper Text */}
        {helperText && !error && (
          <p className="text-xs text-[var(--muted-foreground)]">{helperText}</p>
        )}

        {/* Error */}
        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      </div>
    </div>
  );
}
