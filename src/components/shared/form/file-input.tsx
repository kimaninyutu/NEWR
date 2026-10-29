/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from "react";
import { cn } from "@/utils/utils";
import { CloseIcon, PreviewFile, UploadIcon } from "../icons";

interface FileInputProps {
  label?: string;
  name: string;
  multiple?: boolean;
  required?: boolean;
  disabled?: boolean;
  errorMessage?: React.ReactNode;
  helperText?: string;
  className?: string;
  labelClassName?: string;
  containerClassName?: string;
  onChange?: (files: FileList | null) => void;
  defaultPreview?: string | string[];
  accept?: string;
  placeholder?: string;
  formatHint?: string;
  // When set, a selected file failing either check is rejected at selection
  // time (never reaches onChange) instead of only surfacing once the server
  // rejects it later.
  maxSizeBytes?: number;
  acceptedMimeTypes?: string[];
}

export default function FileInput({
  label,
  name,
  multiple = false,
  required = false,
  disabled = false,
  errorMessage,
  helperText,
  className = "",
  labelClassName = "",
  containerClassName = "",
  onChange,
  defaultPreview,
  accept = ".jpg,.jpeg,.png,.csv,.pdf",
  placeholder = "Upload Document",
  formatHint = "JPG, PNG or PDF (max 5MB)",
  maxSizeBytes,
  acceptedMimeTypes,
}: FileInputProps) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const displayError = errorMessage || selectionError;

  useEffect(() => {
    if (defaultPreview) {
      setPreviews(
        Array.isArray(defaultPreview) ? defaultPreview : [defaultPreview],
      );
    } else {
      setPreviews([]);
    }
  }, [defaultPreview]);

  useEffect(() => {
    return () => {
      previews.forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [previews]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const invalidFile = Array.from(files).find(
      (file) =>
        (acceptedMimeTypes && !acceptedMimeTypes.includes(file.type)) ||
        (maxSizeBytes !== undefined && file.size > maxSizeBytes),
    );
    if (invalidFile) {
      setSelectionError(
        acceptedMimeTypes && !acceptedMimeTypes.includes(invalidFile.type)
          ? "Unsupported file type."
          : `File exceeds the ${Math.floor((maxSizeBytes as number) / (1024 * 1024))}MB limit.`,
      );
      e.target.value = "";
      onChange?.(null);
      setFiles([]);
      previews.forEach((url) => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
      setPreviews([]);
      return;
    }
    setSelectionError(null);
    onChange?.(files);
    setFiles(Array.from(files));

    previews.forEach((u) => {
      if (u.startsWith("blob:")) {
        URL.revokeObjectURL(u);
      }
    });

    const urls = Array.from(files).map((file) => URL.createObjectURL(file));
    setPreviews(urls);
  };

  const removeImage = (url: string, index: number) => {
    // With several files, removing one must keep the rest selected.
    const remaining = files.filter((_, i) => i !== index);
    setFiles(remaining);
    if (remaining.length === 0) {
      onChange?.(null);
    } else {
      const transfer = new DataTransfer();
      remaining.forEach((file) => transfer.items.add(file));
      onChange?.(transfer.files);
    }
    setPreviews((prev) => {
      if (url.startsWith("blob:")) {
        URL.revokeObjectURL(url);
      }
      return prev.filter((p) => p !== url);
    });

    // Reset the file input
    const input = document.getElementById(name) as HTMLInputElement;
    if (input) {
      input.value = "";
    }
  };

  return (
    <div
      className={cn("w-full cursor-pointer", containerClassName)}
      onClick={() => document.getElementById(name)?.click()}
    >
      {label && (
        <label
          htmlFor={name}
          className={cn(
            "block text-sm font-semibold text-[#363146] mb-2",
            labelClassName,
          )}
        >
          {label}
          <span className="text-[#f04c4c]">{required ? "*" : ""}</span>
        </label>
      )}

      <div
        className={cn(
          "border-3 border-dashed rounded p-6 text-center transition-all duration-200",
          disabled
            ? "bg-[#E3E5E8] cursor-not-allowed"
            : "cursor-pointer hover:bg-gray-50",
          displayError ? "border-[#f04c4c]" : "border-[#8B83A4]",
          className,
        )}
      >
        <input
          id={name}
          name={name}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-1">
          {previews.length === 0 ? (
            <>
              <div className="mb-2 text-[#514A68]">
                <UploadIcon />
              </div>
              <div className="text-sm font-medium text-[#363146]">
                {placeholder}
              </div>
              <div>
                <p className="text-xs text-[#8B83A4] mt-1">
                  {formatHint}
                </p>
              </div>
            </>
          ) : null}
        </div>

        {previews.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-3 place-items-center">
            {previews.map((url, index) => (
              <PreviewItem
                key={index}
                url={url}
                index={index}
                onRemove={removeImage}
              />
            ))}
          </div>
        )}
      </div>

      {(displayError || helperText) && (
        <p
          className={cn(
            "text-xs mt-1.5",
            displayError ? "text-[#990000]" : "text-gray-500",
          )}
        >
          {displayError || helperText}
        </p>
      )}
    </div>
  );
}

const PreviewItem = ({
  url,
  index,
  onRemove,
}: {
  url: string;
  index: number;
  onRemove: (url: string, index: number) => void;
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative group w-full">
      {!hasError && url ? (
        <img
          src={url}
          alt={`preview-${index}`}
          className="w-full h-24 object-cover rounded-lg border border-gray-200"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="w-full h-24 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center">
          <PreviewFile />
        </div>
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(url, index);
        }}
        className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition z-10"
      >
        <CloseIcon />
      </button>
    </div>
  );
};
