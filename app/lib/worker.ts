import Papa from "papaparse";

// type CsvParserResult = {
//   initialName: string;
//   pendingDataSetName: {
//     filename: string;
//     headers: string[];
//     rows: string[][];
//     columnTypes: ReturnType<typeof inferColumnTypes>;
//   };
// };

// Robust date pattern — avoids locale-dependent Date.parse()
const DATE_REGEX =
  /^\d{4}-\d{2}-\d{2}$|^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$|^[A-Za-z]{3,9} \d{1,2},? \d{4}$/;

// ID-like column names that look numeric but are actually categories
const ID_HEADER_PATTERN = /\b(id|code|ref|no|num|index|#)\b/i;

function inferColumnTypes(
  headers: string[],
  rows: string[][],
): ("number" | "date" | "text/category")[] {
  return headers.map((header, colIdx) => {
    // Force ID-like columns to text regardless of values
    if (ID_HEADER_PATTERN.test(header)) return "text/category";

    let numCount = 0;
    let dateCount = 0;
    let validRows = 0;
    const sampleRows = rows.slice(0, 20);

    sampleRows.forEach((row) => {
      const cell = (row[colIdx] ?? "").trim();
      if (!cell) return;
      validRows++;

      const cleaned = cell.replace(/[$,% ]/g, "");
      const parsedNum = parseFloat(cleaned);
      const isNum =
        !isNaN(parsedNum) && cleaned.length > 0 && !/[a-zA-Z]/.test(cleaned);
      const isDate = !isNum && DATE_REGEX.test(cell);

      if (isNum) numCount++;
      else if (isDate) dateCount++;
    });

    if (validRows === 0) return "text/category";
    if (numCount / validRows >= 0.5) return "number";
    if (dateCount / validRows >= 0.5) return "date";
    return "text/category";
  });
}

addEventListener("message", (event: MessageEvent<File>) => {
  const file = event.data;
  try {
    Papa.parse<string[]>(file, {
      skipEmptyLines: true,
      // PapaParse handles BOM and encoding automatically when given a File
      complete: (results) => {
        const rows = results.data;
        console.log("rows ", rows);
        if (rows.length < 2) {
          throw Error("CSV must have a header row and at least one data row.");
        }
        if (rows[0].length < 2) {
          throw Error(
            "CSV must have at least 2 columns. Single-column files are not supported.",
          );
        }

        const headers = rows[0].map((h) => h.trim());
        const dataRows = rows.slice(1).map((r) => r.map((c) => c.trim()));
        const columnTypes = inferColumnTypes(headers, dataRows);

        let initialName = file.name
          .replace(/\.[^/.]+$/, "")
          .replace(/[_-]/g, " ");
        initialName =
          initialName.charAt(0).toUpperCase() + initialName.slice(1);
        console.log("About to resolve with:", {
          initialName,
          pendingDataSetName: {
            headers,
            dataRows: dataRows.length,
            columnTypes,
          },
        });
        postMessage({
          type: "data",
          pendingDataSetName: {
            filename: file.name,
            headers,
            rows: dataRows,
            columnTypes,
          },
          initialName,
        });
      },
      error: (err) => {
        postMessage({
          type: "error",
          message: `Failed to parse CSV: ${err.message}`,
        });
      },
    });
  } catch (error) {
    console.log(error);
  }
});
