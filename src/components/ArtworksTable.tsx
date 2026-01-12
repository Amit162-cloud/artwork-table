import { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import type { DataTablePageEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import type { Artwork } from "../types/artwork";
import { fetchArtworks } from "../api/artworks";
import SelectionOverlay from "./SelectionOverlay";

const ROWS = 12;

export default function ArtworksTable() {
  const [rows, setRows] = useState<Artwork[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());
  const [targetCount, setTargetCount] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchArtworks(page);
        if (!mounted) return;
        setRows(res.data);
        setTotal(res.pagination.total);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, [page]);

  useEffect(() => {
    if (targetCount === null) return;

    const updated = new Set(selectedIds);

    for (const row of rows) {
      if (updated.size >= targetCount) break;
      if (!deselectedIds.has(row.id)) {
        updated.add(row.id);
      }
    }

    if (updated.size !== selectedIds.size) {
      setSelectedIds(updated);
    }

    if (updated.size >= targetCount) {
      setTargetCount(null);
    }
  }, [rows, targetCount, selectedIds, deselectedIds]);

  const onPage = (e: DataTablePageEvent) => {
    const newPage = e.first / e.rows + 1;
    setPage(newPage);
  };

  const isSelected = (row: Artwork) =>
    selectedIds.has(row.id) && !deselectedIds.has(row.id);

  const onSelectionChange = (e: { value: Artwork[] }) => {
    const visibleIds = rows.map((r) => r.id);
    const checked = new Set<number>(e.value.map((r) => r.id));

    const newSelected = new Set(selectedIds);
    const newDeselected = new Set(deselectedIds);

    visibleIds.forEach((id) => {
      if (checked.has(id)) {
        newSelected.add(id);
        newDeselected.delete(id);
      } else {
        if (newSelected.has(id)) {
          newDeselected.add(id);
        }
      }
    });

    setSelectedIds(newSelected);
    setDeselectedIds(newDeselected);
  };

  return (
    <div style={{ padding: "1rem" }}>
      <SelectionOverlay onApply={(n) => setTargetCount(n)} />

      <DataTable
        value={rows}
        paginator
        lazy
        rows={ROWS}
        totalRecords={total}
        loading={loading}
        onPage={onPage}
        dataKey="id"
        selectionMode="multiple"
        selection={rows.filter(isSelected)}
        onSelectionChange={onSelectionChange}
      >
        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Place" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Start" />
        <Column field="date_end" header="End" />
      </DataTable>
    </div>
  );
}
