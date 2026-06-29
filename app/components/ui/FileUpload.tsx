import { Loader2, Upload } from "lucide-react";
import React from "react";

interface FileUploadProps {
  handleDrag: (e: React.DragEvent) => void;
  handleDrop: (e: React.DragEvent) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  dragActive: boolean;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  parsing: boolean;
}

const FileUpload = ({
  handleDrag,
  handleDrop,
  fileInputRef,
  dragActive,
  handleFileChange,
  parsing,
}: FileUploadProps) => {
  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      onClick={() => fileInputRef?.current?.click()}
      className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer flex flex-col items-center justify-center gap-3 transition-all ${
        dragActive
          ? "border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/10"
          : "border-slate-200 dark:border-neutral-800 bg-slate-50/40 dark:bg-neutral-905 hover:border-slate-300 dark:hover:border-neutral-700"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleFileChange}
        id="csv-file-input"
      />

      {parsing ? (
        <div className="flex flex-col items-center gap-2 animate-pulse py-4">
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
          <p className="text-xs font-bold text-slate-600 dark:text-neutral-300">
            Evaluating tabular rows...
          </p>
        </div>
      ) : (
        <div className="space-y-2 py-4">
          <div className="mx-auto w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
            <Upload size={20} />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-705 dark:text-neutral-200">
              Drag and drop your transaction CSV here
            </p>
            <p className="text-[11px] text-slate-400">
              or click to browse local files
            </p>
          </div>

          <div className="pt-2 text-[10px] text-slate-400/80 uppercase font-bold tracking-wider">
            Supported Format • Comma-Delimited text (*.csv)
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
