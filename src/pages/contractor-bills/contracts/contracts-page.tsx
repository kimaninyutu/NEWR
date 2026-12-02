import { Link } from "react-router";
import { billContractPath } from "../routes";
import type { BillMetadata } from "@/utils/lib/types/contractor-bills.types";
import {
  billDate,
  billMoney,
  billLabel,
  contractorName,
} from "../shared/read-formatters";
import { useState } from "react";
import Input from "@/components/shared/form/input";
import Button from "@/components/shared/form/button";
import { SearchIcon } from "@/components/shared/icons";
import { type Column } from "@/components/shared/table";
import DateFilterModal from "@/pages/invoices/invoice/components/date-filter-modal";
import { Pagination } from "@/components/shared/pagination";
import { useDebouncedValue } from "@/utils/hooks/useDebouncedValue";
import type {
  ContractorContract,
  ContractorContractsData,
} from "@/utils/lib/types/contractor-bills.types";
import { useContractorRead } from "../shared/use-contractor-read";
import { BillReadTable } from "../shared/read-components";
import { ReadError } from "@/components/shared/read-error";
import { StatusFilter } from "@/components/shared/status-filter";
import { BillPanel, Status } from "../shared/components";

export default function BillContracts() {
  const metadata = useContractorRead<BillMetadata>("metadata");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [range, setRange] = useState({ from: "", to: "" });
  const [showDate, setShowDate] = useState(false);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim());
  const read = useContractorRead<ContractorContractsData>("contracts", {
    search: debouncedSearch || undefined,
    status: status || undefined,
    start_from: range.from || undefined,
    start_to: range.to || undefined,
    page,
    limit: 20,
  });
  const columns: Column<ContractorContract>[] = [
    { header: "Contract ID", accessor: "contract_number" },
    {
      header: "Contractor",
      render: (contract) => contractorName(contract.contractor),
    },
    {
      header: "Start Date",
      render: (contract) => billDate(contract.start_date),
    },
    { header: "End Date", render: (contract) => billDate(contract.end_date) },
    {
      header: "Rate",
      render: ({ compensation: rate }) =>
        `${billMoney(rate.amount, rate.currency)} / ${rate.type === "hourly" ? "hour" : billLabel(rate.pay_frequency)}`,
    },
    {
      header: "Status",
      render: (contract) => (
        <Status value={billLabel(contract.contract_status)} />
      ),
    },
    {
      header: "",
      render: (contract) => (
        <Link className="body-xs" to={billContractPath(contract.hire_id)}>
          View
        </Link>
      ),
    },
  ];
  return (
    <BillPanel>
      <div className="mb-6 flex flex-wrap items-center gap-6">
        <div className="w-full max-w-[360px]">
          <Input
            name="contract_search"
            aria-label="Search contracts"
            icon={<SearchIcon />}
            iconClassName="left-3 pointer-events-none [&_svg]:size-4"
            className="h-9 py-0 pl-9 pr-3 body-xs"
            placeholder="Search contracts by contractor or ID"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <StatusFilter
          id="bill-contract-filter"
          label="Contract status"
          options={[
            { value: "", label: "All statuses" },
            ...(metadata.data?.contract_statuses ?? []).map((item) => ({
              value: item.key,
              label: item.label,
            })),
          ]}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          buttonLabel={(selected) => selected?.label ?? "All Status"}
        />
        <Button
          size="SMALL"
          variant="SECONDARY"
          color="WHITE"
          className="h-9 px-3 py-0 body-xs"
          onClick={() => setShowDate(true)}
        >
          Filter by Start Date
        </Button>
        <Button
          size="SMALL"
          color="WHITE"
          variant="SECONDARY"
          className="h-9 px-3 py-0 body-xs"
          onClick={() => {
            setSearch("");
            setPage(1);
            setStatus("");
            setRange({ from: "", to: "" });
          }}
        >
          Clear Filter
        </Button>
      </div>
      {metadata.error && (
        <ReadError error={metadata.error} onRetry={metadata.reload} />
      )}
      <BillReadTable
        rows={read.data?.contracts ?? []}
        columns={columns}
        loading={read.loading || search.trim() !== debouncedSearch}
        error={read.error}
        onRetry={read.reload}
        keyExtractor={(contract) => contract.hire_id}
        emptyTitle="No contracts found"
        emptyDescription={
          search || status || range.from || range.to
            ? "Try changing your search or filters."
            : "Your contractor contracts will appear here."
        }
      />
      {read.data && read.data.pagination.total_pages > 1 && (
        <Pagination
          currentPage={read.data.pagination.page}
          totalPages={read.data.pagination.total_pages}
          onPageChange={setPage}
        />
      )}
      {showDate && (
        <DateFilterModal
          initialFrom={range.from}
          initialTo={range.to}
          onClose={() => setShowDate(false)}
          onConfirm={(from, to) => {
            setRange({ from, to });
            setPage(1);
            setShowDate(false);
          }}
        />
      )}
    </BillPanel>
  );
}
