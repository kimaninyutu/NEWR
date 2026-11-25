import { useMemo, useState } from "react";
import Button from "@/components/shared/form/button";
import { FilterIcon, SearchIcon } from "@/components/shared/icons";
import { useModal } from "@/utils/hooks/useModal";
import type { AvailableEmployee } from "../data";

interface AddEmployeeModalProps<T extends AvailableEmployee> {
  /** Everyone who can be picked. */
  employees: T[];
  /** Ids already in the pay run — filtered out of the picker. */
  existingIds: string[];
  onAdd: (employees: T[]) => void;
}

const columns = ["Name", "Employment Type", "Country", "Start Date"] as const;

const Checkbox = ({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={`grid h-5 w-5 place-items-center rounded-md border transition-colors ${
      checked ? "border-[#3C329D] bg-[#3C329D]" : "border-[#C7C2E6] bg-white"
    }`}>
    {checked && (
      <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
        <path
          d="M2.5 6.5 5 9l4.5-5.5"
          stroke="#fff"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )}
  </button>
);

export const AddEmployeeModal = <T extends AvailableEmployee>({
  employees,
  existingIds,
  onAdd,
}: AddEmployeeModalProps<T>) => {
  const { closeModal } = useModal();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const candidates = useMemo(
    () =>
      employees.filter(
        (candidate) =>
          !existingIds.includes(candidate.id) &&
          candidate.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [employees, existingIds, search],
  );

  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );

  const submit = () => {
    const picked = employees.filter((candidate) =>
      selected.includes(candidate.id),
    );
    if (picked.length) onAdd(picked);
    closeModal();
  };

  return (
    <section className="w-[calc(100vw-32px)] max-w-[720px] rounded bg-white p-5">
      <h2 className="mb-4 body-lg-semibold text-[#1D1A27]">
        Add Employee to Pay run
      </h2>

      <div className="rounded border border-[#E4E4EE] p-4">
        <div className="flex items-center gap-3 mb-7 mt-4">
          <label className="flex h-10 max-w-[380px] flex-1 items-center gap-2 rounded border border-[#DFDFEA] px-3 text-[#8B83A4]">
            <SearchIcon />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employees"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#363146] outline-none"
            />
          </label>
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-lg bg-[#EEEEF4] px-4 text-sm text-[#363146]">
            <FilterIcon />
            Filter
          </button>
        </div>

        <div className="max-h-[46vh] overflow-y-auto">
          <table className="w-full border-collapse text-center text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#363146]">
                <th className="w-12 py-3.5" />
                {columns.map((column) => (
                  <th key={column} className="px-3 py-3.5 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {candidates.map((candidate, index) => (
                <tr
                  key={candidate.id}
                  className={`text-[#363146] ${
                    index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                  }`}>
                  <td className="py-4 pl-5 pr-2 text-left">
                    <Checkbox
                      checked={selected.includes(candidate.id)}
                      onToggle={() => toggle(candidate.id)}
                      label={`Select ${candidate.name}`}
                    />
                  </td>
                  <td className="px-3 py-4">{candidate.name}</td>
                  <td className="px-3 py-4">{candidate.employmentType}</td>
                  <td className="px-3 py-4">{candidate.country}</td>
                  <td className="px-3 py-4">{candidate.startDate}</td>
                </tr>
              ))}
              {candidates.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-[#8B83A4]">
                    No employees to add
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 flex gap-4">
        <Button color="WHITE" className="flex-1 py-3" onClick={closeModal}>
          Cancel
        </Button>
        <Button
          className="flex-1 py-3"
          onClick={submit}
          disabled={selected.length === 0}>
          Add Employee
        </Button>
      </div>
    </section>
  );
};
