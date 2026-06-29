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
  const [totalPages, setTotalPages] = useState<number>(
    Math.ceil(transactions.length / pageSize),
  );
  // Dynamic CSV Sorting States
  const [dynSortCol, setDynSortCol] = useState<number | null>(null);
  const [dynSortOrder, setDynSortOrder] = useState<"asc" | "desc">("asc");

  const isCustom = rawHeaders && rawRows;
  console.log(totalPages);
  const handlePrev = () => {
    if (currPage > 1) {
      setCurrPage((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currPage < transactions.length) {
      setCurrPage((prev) => prev + 1);
    }
  };

  const handlePageSelect = (pageNumber: number) => {
    setCurrPage(pageNumber);
  };

  // Multi-column and multi-term filtering for standard records
  const filteredTransactions = useMemo(() => {
    const filteredRows = transactions.filter((tx) => {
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
    const startPage = (currPage - 1) * pageSize;
    const endPage = pageSize * currPage + 1;
    return filteredRows.slice(startPage, endPage);
  }, [transactions, searchQuery, statusFilter, currPage, pageSize]);

  // Handle Sort Toggle for standard
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  // Sorted list for standard
  const sortedTransactions = useMemo(() => {
    const list = [...filteredTransactions];
    list.sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      // Clean amount string to comparison float if needed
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
              {sortedDynRows.length > 0 ? (
                sortedDynRows.map((row, rowIdx) => (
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
              {sortedTransactions.length > 0 ? (
                sortedTransactions.map((tx) => {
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
      <div className="flex justify-end p-5">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="p-1 border border-gray-300 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={currPage === 1}
          >
            <ArrowLeftIcon className="h-5 w-5"></ArrowLeftIcon>
          </button>
          {Array(totalPages)
            .fill(1)
            .map((v, i) => {
              const isActive = i + 1 === currPage;
              return (
                <button
                  className={`p-1 border px-2 border-gray-300 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${isActive ? "bg-blue-500 text-white" : ""}`}
                  key={i}
                  onClick={() => handlePageSelect(i + 1)}
                >
                  {i + 1}
                </button>
              );
            })}
          <button
            onClick={handleNext}
            className="p-1 border border-gray-300 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={currPage === totalPages}
          >
            <ArrowRightIcon className="h-5 w-5"></ArrowRightIcon>
          </button>
        </div>
      </div>
    </div>
  );
}
