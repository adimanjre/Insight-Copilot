"use client";
import React, { useState, useMemo, useRef } from "react";
import { TransactionRecord } from "../../types";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Filter,
  ArrowLeftIcon,
  ArrowRightIcon,
} from "lucide-react";

interface TransactionsTableProps {
  transactions: TransactionRecord[];
  rawHeaders?: string[];
  rawRows?: string[][];
  columnTypes?: ("number" | "date" | "text/category")[];
  pageSize: number;
}

type SortField = "name" | "categoryOrPlan" | "amount" | "statusOrType" | "date";
type SortOrder = "asc" | "desc";

export default function TransactionsTable({
  transactions,
  rawHeaders,
  rawRows,
  columnTypes,
  pageSize = 10,
}: TransactionsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currPage, setCurrPage] = useState<number>(1);
  // Dynamic CSV Sorting States
  const [dynSortCol, setDynSortCol] = useState<number | null>(null);
  const [dynSortOrder, setDynSortOrder] = useState<"asc" | "desc">("asc");

  const isCustom = rawHeaders && rawRows;

  const handlePrev = () => {
    if (currPage > 1) setCurrPage((prev) => prev - 1);
  };

  const handleNext = (total: number) => {
    if (currPage < total) setCurrPage((prev) => prev + 1);
  };

  const handlePageSelect = (pageNumber: number) => {
    setCurrPage(pageNumber);
  };

  // Reset to page 1 whenever filters or search change
  const prevSearchRef = useRef(searchQuery);
  const prevStatusRef = useRef(statusFilter);
  if (
    prevSearchRef.current !== searchQuery ||
    prevStatusRef.current !== statusFilter
  ) {
    prevSearchRef.current = searchQuery;
    prevStatusRef.current = statusFilter;
    if (currPage !== 1) setCurrPage(1);
  }

  // 1. Filter the full dataset first (no paging here)
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        tx.name.toLowerCase().includes(query) ||
        tx.categoryOrPlan.toLowerCase().includes(query) ||
        tx.id.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        tx.statusOrType.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [transactions, searchQuery, statusFilter]);

  // Handle Sort Toggle for standard
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  // 2. Sort the full filtered dataset
  const sortedTransactions = useMemo(() => {
    const list = [...filteredTransactions];
    list.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === "amount") {
        const parseAmount = (val: any) =>
          typeof val === "number"
            ? val
            : parseFloat(val.toString().replace(/[^0-9.-]/g, ""));
        valA = parseAmount(valA);
        valB = parseAmount(valB);
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filteredTransactions, sortField, sortOrder]);

  // 3. Derive total pages and slice the current page — AFTER sorting
  const stdTotalPages = Math.max(1, Math.ceil(sortedTransactions.length / pageSize));
  const stdPageStart = (currPage - 1) * pageSize;
  const pagedTransactions = sortedTransactions.slice(stdPageStart, stdPageStart + pageSize);

  // ---- DYNAMIC DUAL ENGINE FOR RAW RECORDS ----
  const filteredDynRows = useMemo(() => {
    if (!rawRows) return [];
    const q = searchQuery.toLowerCase().trim();
    if (!q) return rawRows;
    return rawRows.filter((row) =>
      row.some((cell) => (cell || "").toLowerCase().includes(q)),
    );
  }, [rawRows, searchQuery]);

  const sortedDynRows = useMemo(() => {
    const list = [...filteredDynRows];
    if (dynSortCol === null) return list;

    list.sort((a, b) => {
      const valA = a[dynSortCol] || "";
      const valB = b[dynSortCol] || "";

      // Check if this column is specified as a numeric column
      const isNum = columnTypes && columnTypes[dynSortCol] === "number";

      if (isNum) {
        const cleanA = parseFloat(valA.replace(/[^\d.-]/g, ""));
        const cleanB = parseFloat(valB.replace(/[^\d.-]/g, ""));
        const numA = isNaN(cleanA) ? 0 : cleanA;
        const numB = isNaN(cleanB) ? 0 : cleanB;
        return dynSortOrder === "asc" ? numA - numB : numB - numA;
      }

      // Default alphabetical sort for everything else (dates parse robustly as ISO strings too!)
      return dynSortOrder === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    });

    return list;
  }, [filteredDynRows, dynSortCol, dynSortOrder, columnTypes]);

  // Paginate custom rows after sorting
  const dynTotalPages = Math.max(1, Math.ceil(sortedDynRows.length / pageSize));
  const dynPageStart = (currPage - 1) * pageSize;
  const pagedDynRows = sortedDynRows.slice(dynPageStart, dynPageStart + pageSize);

  const handleDynSort = (colIdx: number) => {
    if (dynSortCol === colIdx) {
      setDynSortOrder(dynSortOrder === "asc" ? "desc" : "asc");
    } else {
      setDynSortCol(colIdx);
      setDynSortOrder("desc");
    }
  };

  const renderDynSortArrow = (colIdx: number) => {
    if (dynSortCol !== colIdx)
      return (
        <ArrowUpDown
          size={11}
          className="text-slate-400 dark:text-neutral-500"
        />
      );
    return dynSortOrder === "asc" ? (
      <ArrowUp size={11} className="text-indigo-650 dark:text-indigo-400" />
    ) : (
      <ArrowDown size={11} className="text-indigo-650 dark:text-indigo-400" />
    );
  };

  const uniqueStatuses = useMemo(() => {
    if (isCustom) return ["all"];
    const statuses = new Set(transactions.map((tx) => tx.statusOrType));
    return ["all", ...Array.from(statuses)];
  }, [transactions, isCustom]);

  const renderSortArrow = (field: SortField) => {
    if (sortField !== field)
      return (
        <ArrowUpDown
          size={12}
          className="text-slate-400 dark:text-neutral-500"
        />
      );
    return sortOrder === "asc" ? (
      <ArrowUp size={12} className="text-indigo-650 dark:text-indigo-400" />
    ) : (
      <ArrowDown size={12} className="text-indigo-650 dark:text-indigo-400" />
    );
  };

  return (
    <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs flex flex-col select-none">
      {/* Search & Filtering Area */}
      <div className="p-4 bg-slate-50/50 dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-72 relative">
          <Search
            size={15}
            className="absolute left-3.5 top-3 text-slate-400 dark:text-neutral-500"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search records..."
            className="w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-hidden focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-slate-800 dark:text-neutral-100"
          />
        </div>

        {!isCustom && (
          <div className="flex gap-2 w-full sm:w-auto shrink-0 justify-end">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-neutral-400 bg-white dark:bg-neutral-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-800">
              <Filter size={13} />
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent font-semibold text-slate-700 dark:text-neutral-200 select-xs focus:outline-hidden cursor-pointer"
              >
                {uniqueStatuses.map((st) => (
                  <option
                    key={st}
                    value={st}
                    className="bg-white dark:bg-neutral-800 text-slate-800 dark:text-white"
                  >
                    {st.charAt(0).toUpperCase() + st.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Main Table Interface */}
      <div className="overflow-x-auto">
        {isCustom ? (
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#fcfdfe] dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800">
              <tr>
                {rawHeaders.map((header, colIdx) => (
                  <th
                    key={colIdx}
                    onClick={() => handleDynSort(colIdx)}
                    className="px-6 py-3.5 text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-neutral-400 font-extrabold cursor-pointer hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{header}</span>
                      {renderDynSortArrow(colIdx)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-xs text-slate-700 dark:text-neutral-300 divide-y divide-slate-100 dark:divide-neutral-800/60">
              {pagedDynRows.length > 0 ? (
                pagedDynRows.map((row, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className="hover:bg-slate-50/50 dark:hover:bg-neutral-800/30 transition-colors font-medium text-slate-650 dark:text-neutral-300"
                  >
                    {row.map((cell, colIdx) => {
                      const isNum =
                        columnTypes && columnTypes[colIdx] === "number";
                      return (
                        <td
                          key={colIdx}
                          className={`px-6 py-3 truncate max-w-[200px] ${isNum ? "font-mono font-extrabold text-[12px] text-slate-800 dark:text-neutral-100" : ""}`}
                        >
                          {cell}
                        </td>
                      );
                    })}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={rawHeaders.length}
                    className="px-6 py-10 text-center text-slate-400 dark:text-neutral-500"
                  >
                    No raw records match your query filters or criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#fcfdfe] dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800">
              <tr>
                <th
                  onClick={() => handleSort("name")}
                  className="px-6 py-3.5 text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-neutral-400 font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Item Name
                    {renderSortArrow("name")}
                  </div>
                </th>

                <th
                  onClick={() => handleSort("categoryOrPlan")}
                  className="px-6 py-3.5 text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-neutral-400 font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Category / Class
                    {renderSortArrow("categoryOrPlan")}
                  </div>
                </th>

                <th
                  onClick={() => handleSort("amount")}
                  className="px-6 py-3.5 text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-neutral-400 font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Value
                    {renderSortArrow("amount")}
                  </div>
                </th>

                <th
                  onClick={() => handleSort("statusOrType")}
                  className="px-6 py-3.5 text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-neutral-400 font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Status / Group
                    {renderSortArrow("statusOrType")}
                  </div>
                </th>

                <th
                  onClick={() => handleSort("date")}
                  className="px-6 py-3.5 text-[10.5px] uppercase tracking-wider text-slate-500 dark:text-neutral-400 font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-neutral-800/40 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    Posting Date
                    {renderSortArrow("date")}
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="text-xs text-slate-700 dark:text-neutral-300 divide-y divide-slate-100 dark:divide-neutral-800/60">
              {pagedTransactions.length > 0 ? (
                pagedTransactions.map((tx) => {
                  const amountVal =
                    typeof tx.amount === "number"
                      ? tx.amount
                      : parseFloat(
                          tx.amount.toString().replace(/[^0-9.-]/g, ""),
                        );

                  // Color badges depending on states
                  const statusStr = tx.statusOrType.toLowerCase();
                  let statusBadge = (
                    <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-50 text-slate-650 dark:bg-neutral-800 dark:text-neutral-350">
                      {tx.statusOrType}
                    </span>
                  );

                  if (statusStr === "paid" || statusStr === "income") {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                        ● {tx.statusOrType}
                      </span>
                    );
                  } else if (statusStr === "expense") {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10.5px] font-bold bg-red-50 text-red-700 dark:bg-rose-950/20 dark:text-red-400">
                        ● {tx.statusOrType}
                      </span>
                    );
                  } else if (statusStr === "pending") {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/10 dark:text-amber-400">
                        ● {tx.statusOrType}
                      </span>
                    );
                  } else if (statusStr === "failed") {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10.5px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400">
                        ● {tx.statusOrType}
                      </span>
                    );
                  }

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-neutral-800/30 transition-colors group"
                    >
                      <td className="px-6 py-3 font-semibold text-slate-800 dark:text-neutral-200">
                        {tx.name}
                        <span className="block text-[10px] font-medium text-slate-400 dark:text-neutral-500 mt-0.5">
                          ID: {tx.id}
                        </span>
                      </td>

                      <td className="px-6 py-3 text-slate-500 dark:text-neutral-400">
                        {tx.categoryOrPlan}
                      </td>

                      <td className="px-6 py-3 font-mono font-extrabold text-[12px] text-slate-800 dark:text-neutral-100">
                        <span
                          className={
                            statusStr === "income"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : ""
                          }
                        >
                          {statusStr === "income"
                            ? "+"
                            : statusStr === "expense"
                              ? "-"
                              : ""}
                          $
                          {amountVal.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </td>

                      <td className="px-6 py-3">{statusBadge}</td>

                      <td className="px-6 py-3 text-slate-450 dark:text-neutral-400 font-mono text-[11px]">
                        {tx.date}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-slate-400 dark:text-neutral-500"
                  >
                    No records match your query filters or criteria. Try
                    modifying your search term above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      {/* Pagination Controls */}
      {(() => {
        const totalPages = isCustom ? dynTotalPages : stdTotalPages;
        if (totalPages <= 1) return null;

        // Build a sliding window: always show first, last, current ±2, with ellipsis
        const buildPageWindow = (): (number | "...")[] => {
          const pages: (number | "...")[] = [];
          const delta = 2;
          const left = currPage - delta;
          const right = currPage + delta;

          let prev: number | null = null;
          for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= left && i <= right)) {
              if (prev !== null && i - prev > 1) pages.push("...");
              pages.push(i);
              prev = i;
            }
          }
          return pages;
        };

        return (
          <div className="flex justify-between items-center px-5 py-3.5 border-t border-slate-100 dark:border-neutral-800">
            <span className="text-xs text-slate-400 dark:text-neutral-500">
              Page {currPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                disabled={currPage === 1}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-neutral-700 text-slate-500 dark:text-neutral-400 hover:bg-slate-50 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeftIcon className="h-3.5 w-3.5" />
              </button>

              {buildPageWindow().map((page, idx) =>
                page === "..." ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1 text-xs text-slate-400 dark:text-neutral-500 select-none"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={page}
                    onClick={() => handlePageSelect(page as number)}
                    className={`min-w-[28px] h-7 px-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      currPage === page
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-neutral-400 hover:bg-slate-50 dark:hover:bg-neutral-800"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                onClick={() => handleNext(totalPages)}
                disabled={currPage === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-neutral-700 text-slate-500 dark:text-neutral-400 hover:bg-slate-50 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
