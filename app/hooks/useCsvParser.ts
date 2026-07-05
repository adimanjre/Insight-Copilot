import { useEffect, useRef, useState } from "react";

const useCsvParser = () => {
  const [pendingDatasetName, setPendingDatasetName] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pendingUpload, setPendingUpload] = useState<{
    filename: string;
    headers: string[];
    rows: string[][];
    columnTypes: ("number" | "date" | "text/category")[];
  } | null>(null);
  const [parsing, setParsing] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  useEffect(() => {
    workerRef.current = new Worker(
      new URL("../lib/worker.ts", import.meta.url),
    );
    workerRef.current.onmessage = (event) => {
      const { type } = event.data;
      if (type === "error") {
        setUploadError(event.data.message);
        setParsing(false);
        return;
      }
      const { pendingDataSetName, initialName } = event.data;
      setPendingUpload(pendingDataSetName);
      setPendingDatasetName(initialName);
      setParsing(false);
    };
    // Terminate the worker when the component using this hook unmounts
    // to prevent orphaned threads and memory leaks.
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);
  const handleCSVFile = (file: File) => {
    setUploadError(null);
    setParsing(true);
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setUploadError("Only .csv files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File exceeds 10 MB. Please upload a smaller dataset.");
      return;
    }
    try {
      if (workerRef.current) {
        workerRef.current.postMessage(file);
      }
    } catch (error: unknown) {
      console.warn(error);
      if (error instanceof Error) {
        setUploadError(error.message);
      } else {
        setUploadError("Something Went Wrong!");
        console.error(error);
      }
    }
  };
  return {
    pendingDatasetName,
    uploadError,
    handleCSVFile,
    parsing,
    pendingUpload,
    setPendingDatasetName,
    setPendingUpload,
    setUploadError,
  };
};

export default useCsvParser;
