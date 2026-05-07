import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider } from "@mui/material";
import theme from "@/theme";
import DataTable, { type Column } from "./DataTable";

interface Row extends Record<string, unknown> {
    id: number;
    name: string;
    status: string;
}

const columns: Column<Row>[] = [
    { id: "name", label: "Name", sortable: true },
    { id: "status", label: "Status" },
];

const rows: Row[] = [
    { id: 1, name: "Alice", status: "ACTIVE" },
    { id: 2, name: "Bob", status: "PENDING" },
    { id: 3, name: "Carol", status: "INACTIVE" },
];

function wrap(ui: React.ReactElement) {
    return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

describe("DataTable", () => {
    it("renders column headers", () => {
        wrap(
            <DataTable
                columns={columns}
                rows={rows}
                totalCount={3}
                page={0}
                pageSize={10}
                onPageChange={jest.fn()}
                onPageSizeChange={jest.fn()}
            />,
        );
        expect(screen.getByText("Name")).toBeInTheDocument();
        expect(screen.getByText("Status")).toBeInTheDocument();
    });

    it("renders row data", () => {
        wrap(
            <DataTable
                columns={columns}
                rows={rows}
                totalCount={3}
                page={0}
                pageSize={10}
                onPageChange={jest.fn()}
                onPageSizeChange={jest.fn()}
            />,
        );
        expect(screen.getByText("Alice")).toBeInTheDocument();
        expect(screen.getByText("Bob")).toBeInTheDocument();
        expect(screen.getByText("Carol")).toBeInTheDocument();
    });

    it("calls onSortChange when sortable header is clicked", () => {
        const onSort = jest.fn();
        wrap(
            <DataTable
                columns={columns}
                rows={rows}
                totalCount={3}
                page={0}
                pageSize={10}
                onPageChange={jest.fn()}
                onPageSizeChange={jest.fn()}
                onSortChange={onSort}
                sortBy="name"
                sortDir="asc"
            />,
        );
        fireEvent.click(screen.getByText("Name"));
        expect(onSort).toHaveBeenCalledWith("name", "desc");
    });

    it("shows empty state when rows is empty", () => {
        wrap(
            <DataTable
                columns={columns}
                rows={[]}
                totalCount={0}
                page={0}
                pageSize={10}
                onPageChange={jest.fn()}
                onPageSizeChange={jest.fn()}
                emptyTitle="Nothing here"
            />,
        );
        expect(screen.getByText("Nothing here")).toBeInTheDocument();
    });

    it("shows skeleton rows when loading", () => {
        const { container } = wrap(
            <DataTable
                columns={columns}
                rows={[]}
                totalCount={0}
                page={0}
                pageSize={10}
                onPageChange={jest.fn()}
                onPageSizeChange={jest.fn()}
                loading
                skeletonRows={3}
            />,
        );
        // MUI Skeleton renders with role="progressbar" or as a span with a wave class
        const skeletons = container.querySelectorAll(".MuiSkeleton-root");
        // 3 rows × 2 columns = 6 skeletons
        expect(skeletons.length).toBe(6);
    });

    it("calls onRowClick when a row is clicked", () => {
        const onRowClick = jest.fn();
        wrap(
            <DataTable
                columns={columns}
                rows={rows}
                totalCount={3}
                page={0}
                pageSize={10}
                onPageChange={jest.fn()}
                onPageSizeChange={jest.fn()}
                onRowClick={onRowClick}
            />,
        );
        fireEvent.click(screen.getByText("Alice"));
        expect(onRowClick).toHaveBeenCalledWith(rows[0]);
    });

    it("calls onPageChange when next page is clicked", () => {
        const onPageChange = jest.fn();
        wrap(
            <DataTable
                columns={columns}
                rows={rows}
                totalCount={30}
                page={0}
                pageSize={10}
                onPageChange={onPageChange}
                onPageSizeChange={jest.fn()}
            />,
        );
        fireEvent.click(screen.getByTitle("Go to next page"));
        expect(onPageChange).toHaveBeenCalledWith(1);
    });
});
