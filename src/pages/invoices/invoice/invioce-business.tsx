import { useNavigate } from "react-router";
import CardWrapper from "./components/card-wrapper";
import FilterBar from "./components/filter-bar";
import { InvoiceTable } from "./components/invoice-table";
import { Pagination } from "../../../components/shared/pagination";
import { useState } from "react";

export const InvoiceBusiness = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 10;

  const navigate = useNavigate();
  return (
    <div className="py-8">
      <CardWrapper />

      <div className="bg-white mt-8 p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <FilterBar />
          <button
            className="bg-[#3C329D] px-3 py-[7px] text-white text-semibold text-base rounded"
            onClick={() => navigate("/invoices/create")}
          >
            Create New Invoice
          </button>
        </div>
        <InvoiceTable />
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};
