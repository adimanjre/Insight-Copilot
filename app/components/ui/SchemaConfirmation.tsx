import { Dispatch, SetStateAction } from "react";

interface SchemaProps {
  pendingUpload: {
    filename: string;
    headers: string[];
    rows: string[][];
    columnTypes: ("number" | "date" | "text/category")[];
  } | null;
  pendingDatasetName: string;
  setPendingDatasetName: Dispatch<SetStateAction<string>>;
  setPendingUpload: Dispatch<
    SetStateAction<{
      filename: string;
      headers: string[];
      rows: string[][];
      columnTypes: ("number" | "date" | "text/category")[];
    } | null>
  >;
  setUploadError: Dispatch<SetStateAction<string | null>>;
  handleGenerateDashboard: () => void;
}

const SchemaConfirmation = ({
  pendingUpload,
  pendingDatasetName,
  setPendingDatasetName,
  setPendingUpload,
  setUploadError,
  handleGenerateDashboard,
}: SchemaProps) => {
  return (
    <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-3xl shadow-xs p-6 sm:p-8 space-y-6">
      <div className="space-y-2">
        <span className="px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 text-[10px] font-extrabold tracking-widest rounded-lg uppercase border border-indigo-100 dark:border-indigo-900/30">
          Active Intake Parser
        </span>
        <h3 className="text-xl font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
          Confirm Custom Schema
        </h3>
        <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed font-semibold">
          Detected{" "}
          <span className="text-indigo-600 dark:text-indigo-400 font-bold">
            {pendingUpload?.headers.length} columns
          </span>{" "}
          in{" "}
          <code className="px-1.5 py-0.5 bg-slate-100 dark:bg-neutral-800 rounded font-mono text-[11px]">
            {pendingUpload?.filename}
          </code>
          . Adjust column types if auto-detection was wrong.
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-extrabold text-slate-400 dark:text-neutral-500 uppercase tracking-widest block">
          Dataset Name
        </label>
        <input
          type="text"
          value={pendingDatasetName}
          onChange={(e) => setPendingDatasetName(e.target.value)}
          placeholder="e.g. Q2 Performance Log"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-800/10 text-xs font-semibold focus:outline-hidden focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
        />
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-extrabold text-slate-400 dark:text-neutral-500 uppercase tracking-widest">
          Detected Columns &amp; Types
        </h4>
        <div className="border border-slate-200 dark:border-neutral-800 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-neutral-800">
          {pendingUpload?.headers.map((hdr, idx) => {
            const samples = pendingUpload.rows
              .slice(0, 3)
              .map((r) => r[idx])
              .filter(Boolean)
              .join(", ");
            return (
              <div
                key={idx}
                className="p-4 bg-slate-50/30 dark:bg-neutral-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-800 dark:text-neutral-100">
                    {hdr}
                  </p>
                  {samples && (
                    <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono truncate max-w-xs">
                      {samples}
                    </p>
                  )}
                </div>
                <select
                  value={pendingUpload.columnTypes[idx]}
                  onChange={(e) => {
                    const updated = [...pendingUpload.columnTypes];
                    updated[idx] = e.target.value as
                      | "number"
                      | "date"
                      | "text/category";
                    setPendingUpload({
                      ...pendingUpload,
                      columnTypes: updated,
                    });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-800 text-xs font-semibold focus:outline-hidden text-slate-700 dark:text-neutral-200 cursor-pointer"
                >
                  <option value="number">Numeric Value</option>
                  <option value="date">Calendar Date</option>
                  <option value="text/category">Categorical / Text</option>
                </select>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          onClick={() => {
            setPendingUpload(null);
            setUploadError(null);
          }}
          className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-100 rounded-xl hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={handleGenerateDashboard}
          disabled={!pendingDatasetName.trim()}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:dark:bg-neutral-800 text-white rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer"
        >
          Generate Dashboard
        </button>
      </div>
    </div>
  );
};

export default SchemaConfirmation;
