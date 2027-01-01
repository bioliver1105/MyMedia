import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
    page: number;
    totalPages: number;
    total: number;
    limit: number;
    isLoading: boolean;
    onPageChange: (page: number) => void;
}

function Pagination({
    page,
    totalPages,
    total,
    limit,
    isLoading,
    onPageChange
}: PaginationProps) {

    if (total === 0) {
        return null;
    }

    const startItem = (page - 1) * limit + 1;

    const endItem = Math.min(
        page * limit,
        total
    );

    const startPage = Math.max(1, page - 2);

    const endPage = Math.min(
        totalPages,
        page + 2
    );

    const pages = Array.from(
        { length: Math.max(0, endPage - startPage + 1) },
        (_, index) => startPage + index
    );

    return (
        <div className="mt-8 flex flex-col items-center gap-4">

            <p className="text-sm text-zinc-400">
                Showing {startItem}–{endItem} of {total} media items
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2">

                <button
                    type="button"
                    aria-label="Previous page"
                    disabled={page <= 1 || isLoading}
                    onClick={() => onPageChange(page - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronLeft size={20} />
                </button>

                {pages.map(pageNumber => (

                    <button
                        key={pageNumber}
                        type="button"
                        aria-label={`Page ${pageNumber}`}
                        aria-current={
                            pageNumber === page
                                ? "page"
                                : undefined
                        }
                        disabled={isLoading}
                        onClick={() => onPageChange(pageNumber)}
                        className={`h-10 min-w-10 rounded-lg px-3 text-sm font-medium transition ${
                            pageNumber === page
                                ? "bg-violet-600 text-white"
                                : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        }`}
                    >
                        {pageNumber}
                    </button>

                ))}

                <button
                    type="button"
                    aria-label="Next page"
                    disabled={page >= totalPages || isLoading}
                    onClick={() => onPageChange(page + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronRight size={20} />
                </button>

            </div>

            <p className="text-xs text-zinc-500">
                Page {page} of {totalPages}
            </p>

        </div>
    );
}

export default Pagination;