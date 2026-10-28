import { useState } from "react";
import { Link } from "react-router";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import Button from "@/components/shared/form/button";
import { SearchIcon } from "@/components/shared/icons";
import { Table, type Column } from "@/components/shared/table";
import DateFilterModal from "@/pages/invoices/invoice/components/date-filter-modal";
import { useBills } from "./bills-context";
import { BillPanel, Status } from "./components";
import { date } from "./formatters";
import { billContractPath } from "./routes";
import type { BillContract } from "./types";

export default function BillContracts() {
  const { contracts } = useBills();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [range, setRange] = useState({ from: "", to: "" });
  const [showDate, setShowDate] = useState(false);
  const filtered = contracts.filter(
    (contract) =>
      `${contract.id} ${contract.contractor}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (!status || contract.status === status) &&
      (!range.from || contract.startDate >= range.from) &&
      (!range.to || contract.startDate <= range.to),
  );
  const columns: Column<BillContract>[] = [
    { header: "Contract ID", accessor: "id" },
    { header: "Contractor", accessor: "contractor" },
    { header: "Start Date", render: (contract) => date(contract.startDate) },
    { header: "End Date", render: (contract) => date(contract.endDate) },
    { header: "Rate", render: (contract) => `$${contract.hourlyRate}/hr` },
    {
      header: "Status",
      render: (contract) => <Status value={contract.status} />,
    },
    {
      header: "",
      render: (contract) => (
        <Link className="body-xs" to={billContractPath(contract.id)}>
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
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="w-[110px]">
          <Select
            name="contract_status"
            aria-label="Contract status"
            placeholder="All Status"
            className="h-9 border-0 bg-(--color-surface-button-sec-default) py-0 pl-3 pr-7 body-xs"
            containerClassName="[&_svg]:size-3"
            options={["", "Active", "Terminated", "Expired"].map((value) => ({
              label: value || "All Status",
              value,
            }))}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          />
        </div>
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
            setStatus("");
            setRange({ from: "", to: "" });
          }}
        >
          Clear Filter
        </Button>
      </div>
      <Table
        data={filtered}
        columns={columns}
        keyExtractor={(contract) => contract.id}
        className="[&_table]:border-spacing-y-0 [&_td]:px-4 [&_td]:py-4 [&_th]:px-4 [&_th]:py-3"
      />
      {!filtered.length && (
        <p className="py-8 text-center body-sm text-(--color-text-caption)">
          No contracts found
        </p>
      )}
      {showDate && (
        <DateFilterModal
          initialFrom={range.from}
          initialTo={range.to}
          onClose={() => setShowDate(false)}
          onConfirm={(from, to) => {
            setRange({ from, to });
            setShowDate(false);
          }}
        />
      )}
    </BillPanel>
  );
}
