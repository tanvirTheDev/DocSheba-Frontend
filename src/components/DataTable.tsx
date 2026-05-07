/**
 * DataTable — generic server-paginated, sortable table.
 *
 * Features:
 * - Column definitions with optional render overrides
 * - Sort by clicking column header (single-column sort)
 * - Server pagination via MUI TablePagination
 * - Loading skeleton rows
 * - Empty state slot
 * - Row click handler
 *
 * Usage:
 *   <DataTable
 *     columns={[
 *       { id: "name", label: "Name", sortable: true },
 *       { id: "status", label: "Status", render: (row) => <StatusChip value={row.status} /> },
 *     ]}
 *     rows={patients}
 *     totalCount={meta.total}
 *     page={page}
 *     pageSize={pageSize}
 *     onPageChange={setPage}
 *     onPageSizeChange={setPageSize}
 *     sortBy={sortBy}
 *     sortDir={sortDir}
 *     onSortChange={(col, dir) => { setSortBy(col); setSortDir(dir); }}
 *     loading={isLoading}
 *   />
 */

import {
    Box,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TableSortLabel,
    type SxProps,
    type Theme,
} from "@mui/material";
import EmptyState from "@/components/EmptyState";

// ─── Column definition ────────────────────────────────────────────────────────

export interface Column<T = Record<string, unknown>> {
    /** Unique column identifier; maps to a row property for default rendering */
    id: string;
    label: string;
    /** If true, the column header renders a sort button */
    sortable?: boolean;
    /** Align cell content. Default "left". */
    align?: "left" | "center" | "right";
    /** Min width in px */
    minWidth?: number;
    /** Custom cell renderer */
    render?: (row: T, idx: number) => React.ReactNode;
    /** Apply sx to every cell in this column */
    cellSx?: SxProps<Theme>;
}

// ─── Component props ──────────────────────────────────────────────────────────

export type SortDir = "asc" | "desc";

export interface DataTableProps<T extends Record<string, unknown>> {
    columns: Column<T>[];
    rows: T[];
    totalCount: number;
    page: number; // 0-based
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    pageSizeOptions?: number[];
    sortBy?: string;
    sortDir?: SortDir;
    onSortChange?: (columnId: string, dir: SortDir) => void;
    loading?: boolean;
    skeletonRows?: number;
    /** Called when user clicks a data row */
    onRowClick?: (row: T) => void;
    /** Unique key extractor — defaults to row["id"] */
    rowKey?: (row: T) => string | number;
    emptyTitle?: string;
    emptyDescription?: string;
    emptyAction?: React.ReactNode;
    sx?: SxProps<Theme>;
    /** sx applied to the TableContainer */
    containerSx?: SxProps<Theme>;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function DataTable<T extends Record<string, unknown>>({
    columns,
    rows,
    totalCount,
    page,
    pageSize,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = [10, 25, 50],
    sortBy,
    sortDir = "asc",
    onSortChange,
    loading = false,
    skeletonRows = 5,
    onRowClick,
    rowKey,
    emptyTitle,
    emptyDescription,
    emptyAction,
    sx,
    containerSx,
}: DataTableProps<T>) {
    const handleSort = (columnId: string) => {
        if (!onSortChange) return;
        const newDir: SortDir =
            sortBy === columnId && sortDir === "asc" ? "desc" : "asc";
        onSortChange(columnId, newDir);
    };

    const getKey = (row: T, idx: number) => {
        if (rowKey) return rowKey(row);
        const id = row["id"];
        return id != null ? String(id) : idx;
    };

    const cellValue = (row: T, colId: string) => {
        const val = row[colId];
        if (val === null || val === undefined) return "—";
        return String(val);
    };

    return (
        <Box sx={sx}>
            <TableContainer sx={{ ...containerSx }}>
                <Table size="small" aria-label="data table">
                    {/* ── Header ── */}
                    <TableHead>
                        <TableRow>
                            {columns.map((col) => (
                                <TableCell
                                    key={col.id}
                                    align={col.align ?? "left"}
                                    sortDirection={sortBy === col.id ? sortDir : false}
                                    sx={{ minWidth: col.minWidth, fontWeight: 700, whiteSpace: "nowrap" }}
                                >
                                    {col.sortable && onSortChange ? (
                                        <TableSortLabel
                                            active={sortBy === col.id}
                                            direction={sortBy === col.id ? sortDir : "asc"}
                                            onClick={() => handleSort(col.id)}
                                        >
                                            {col.label}
                                        </TableSortLabel>
                                    ) : (
                                        col.label
                                    )}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    {/* ── Body ── */}
                    <TableBody>
                        {loading
                            ? Array.from({ length: skeletonRows }).map((_, rIdx) => (
                                  <TableRow key={rIdx}>
                                      {columns.map((col) => (
                                          <TableCell key={col.id}>
                                              <Skeleton variant="text" width="80%" />
                                          </TableCell>
                                      ))}
                                  </TableRow>
                              ))
                            : rows.map((row, rIdx) => (
                                  <TableRow
                                      key={getKey(row, rIdx)}
                                      hover={Boolean(onRowClick)}
                                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                                      sx={{
                                          cursor: onRowClick ? "pointer" : "default",
                                          "&:last-child td": { border: 0 },
                                      }}
                                  >
                                      {columns.map((col) => (
                                          <TableCell
                                              key={col.id}
                                              align={col.align ?? "left"}
                                              sx={col.cellSx}
                                          >
                                              {col.render
                                                  ? col.render(row, rIdx)
                                                  : cellValue(row, col.id)}
                                          </TableCell>
                                      ))}
                                  </TableRow>
                              ))}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* ── Empty state (no loader + no rows) ── */}
            {!loading && rows.length === 0 && (
                <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                    action={emptyAction}
                />
            )}

            {/* ── Pagination ── */}
            <TablePagination
                component="div"
                count={totalCount}
                page={page}
                rowsPerPage={pageSize}
                rowsPerPageOptions={pageSizeOptions}
                onPageChange={(_, p) => onPageChange(p)}
                onRowsPerPageChange={(e) => {
                    onPageSizeChange(Number(e.target.value));
                    onPageChange(0);
                }}
                labelRowsPerPage="Rows per page"
                sx={{ borderTop: "1px solid", borderColor: "divider" }}
            />
        </Box>
    );
}
