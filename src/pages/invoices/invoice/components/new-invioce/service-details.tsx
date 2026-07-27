/* eslint-disable react-hooks/purity */
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { invoiceService } from "@/api/services/invoice.services";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import { useFormContext, Controller } from "react-hook-form";
import { TrashIcon } from "@/components/shared/icons";
// import Toggle from "@/components/shared/toggle";
import Input from "@/components/shared/form/input";
import Textarea from "@/components/shared/form/textarea";
import type {
  InvoiceFullType,
  LineItemType,
} from "@/utils/lib/form-validation/invoice-validation";

const ServiceDetails = () => {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<InvoiceFullType>();

  const items = watch("items") ?? [];
  const tax = watch("tax");
  const discount = watch("discount");
  const currency = watch("currency") ?? "";
  const clientPaysFee = watch("client_pays_fee") ?? false;

  const [draftItem, setDraftItem] = useState({
    description: "",
    qty: "",
    unitPrice: "",
    unitPriceDisplay: "",
  });

  const draftQty = parseFloat(draftItem.qty) || 0;
  const draftUnitPrice = parseFloat(draftItem.unitPrice) || 0;
  const draftTotal = draftQty * draftUnitPrice;

  const handleUnitPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/,/g, "");
    if (raw !== "" && !/^\d*\.?\d*$/.test(raw)) return;
    const numeric = parseFloat(raw) || 0;
    const display =
      raw === ""
        ? ""
        : numeric.toLocaleString("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          });
    setDraftItem({ ...draftItem, unitPrice: raw, unitPriceDisplay: display });
  };

  const handleAddLineItem = () => {
    if (!draftItem.description || draftQty <= 0 || draftUnitPrice <= 0) return;

    const newItem: LineItemType = {
      id: Date.now().toString(),
      description: draftItem.description,
      quantity: draftQty,
      unit_price: draftUnitPrice,
      total: draftTotal,
    };

    const updated = [...items, newItem];
    setValue("items", updated, { shouldValidate: true });
    // recalcTotals(updated);
    setDraftItem({
      description: "",
      qty: "",
      unitPrice: "",
      unitPriceDisplay: "",
    });
  };

  const handleCancelDraft = () => {
    setDraftItem({
      description: "",
      qty: "",
      unitPrice: "",
      unitPriceDisplay: "",
    });
  };

  const handleDeleteItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    setValue("items", updated, { shouldValidate: true });
    // recalcTotals(updated);
  };

  const businessId = useSelector(selectBusinessId) as string;
  const [apiTotals, setApiTotals] = useState({
    subtotal: 0,
    tax: 0,
    discount: 0,
    total: 0,
  });

  useEffect(() => {
    const fetchTotals = async () => {
      if (items.length === 0) {
        setApiTotals({ subtotal: 0, tax: 0, discount: 0, total: 0 });
        setValue("subtotal", 0);
        setValue("total", 0);
        return;
      }
      try {
        const payload = {
          currency,
          tax_rate_bps: Math.round((tax || 0) * 100),
          discount_rate_bps: Math.round((discount || 0) * 100),
          line_items: items.map((item) => ({
            description: item.description,
            quantity: item.quantity.toString(),
            unit_amount: item.unit_price.toString(),
          })),
        };
        const res = await invoiceService.previewTotals(businessId, payload);
        const data = res.data.data;
        const subtotalCalc = parseFloat(data.subtotal_minor) / 100;
        const totalCalc = parseFloat(data.total_minor) / 100;

        setApiTotals({
          subtotal: subtotalCalc,
          tax: parseFloat(data.tax_minor) / 100,
          discount: parseFloat(data.discount_minor) / 100,
          total: totalCalc,
        });

        setValue("subtotal", subtotalCalc);
        setValue("total", totalCalc);
      } catch (error) {
        console.error("Failed to fetch totals", error);
      }
    };

    const timeoutId = setTimeout(fetchTotals, 500);
    return () => clearTimeout(timeoutId);
  }, [items, tax, discount, currency, businessId, setValue]);

  const transactionFeeRate = 0.05;
  const transactionFee = clientPaysFee
    ? apiTotals.subtotal * transactionFeeRate
    : 0;
  const finalTotal = apiTotals.total + transactionFee;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: ["USD", "EUR", "GBP", "NGN", "CAD"].includes(currency)
        ? currency
        : "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="bg-white rounded p-8 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      <h2 className="text-lg font-semibold text-[#1D1A27] mb-6">
        Service Details
      </h2>

      {/* Line Items */}
      <div className="mb-8">
        <div className="border border-[#E5E7EB] rounded-lg bg-[#FBFBFB] py-2">
          {/* ── Desktop: grid table ── */}
          <div className="hidden md:block">
            {/* Header */}
            <div className="grid grid-cols-[1fr_80px_100px_100px_32px] gap-3 px-4 py-2 place-items-center">
              <p className="text-sm font-semibold text-[#363146]">
                Description
              </p>
              <p className="text-sm font-semibold text-[#363146] text-center">
                Qty
              </p>
              <p className="text-sm font-semibold text-[#363146] text-center">
                Unit Price
              </p>
              <p className="text-sm font-semibold text-[#363146] text-center">
                Total
              </p>
              <div></div>
            </div>

            {/* Existing Items */}
            <div className="flex flex-col">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[1fr_80px_100px_100px_32px] gap-3 items-center px-4 py-2">
                  <p className="text-sm text-[#363146] capitalize">
                    {item.description}
                  </p>
                  <p className="text-sm text-[#363146] text-center">
                    {item.quantity}
                  </p>
                  <p className="text-sm text-[#363146] text-center">
                    {formatCurrency(item.unit_price)}
                  </p>
                  <p className="text-sm text-[#363146] text-center">
                    {formatCurrency(item.total)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#FFE5E5] transition-colors">
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>

            {/* Draft Input Row */}
            <div className="grid grid-cols-[1fr_80px_100px_100px_32px] gap-3 items-center px-4 py-2 mt-2">
              <input
                type="text"
                placeholder="Item description"
                value={draftItem.description}
                onChange={(e) =>
                  setDraftItem({ ...draftItem, description: e.target.value })
                }
                className="w-full outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-xs border border-[#DFDFEA] rounded px-[10px] py-[8px] bg-white"
              />
              <input
                type="number"
                min="0"
                step="any"
                placeholder="0"
                value={draftItem.qty}
                onChange={(e) =>
                  setDraftItem({ ...draftItem, qty: e.target.value })
                }
                className="w-full outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-xs border border-[#DFDFEA] rounded px-[10px] py-[8px] bg-white"
              />
              <input
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={draftItem.unitPriceDisplay}
                onChange={handleUnitPriceChange}
                className="w-full outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-xs border border-[#DFDFEA] rounded px-[10px] py-[8px] bg-white"
              />
              <input
                type="text"
                placeholder="0.00"
                readOnly
                value={
                  draftTotal > 0
                    ? draftTotal.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })
                    : ""
                }
                className="w-full outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-xs border border-[#DFDFEA] rounded px-[10px] py-[8px] bg-white"
              />
              <button
                type="button"
                onClick={handleCancelDraft}
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#FFE5E5] transition-colors">
                <TrashIcon />
              </button>
            </div>
          </div>

          {/* ── Mobile: stacked cards ── */}
          <div className="md:hidden divide-y divide-[#E5E7EB]">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex flex-col gap-1 min-w-0">
                  <p className="text-sm font-medium text-[#363146] capitalize truncate">
                    {item.description}
                  </p>
                  <div className="flex flex-col gap-x-4 gap-y-0.5 text-xs text-[#8B83A4]">
                    <span>Qty: {item.quantity}</span>
                    <span>Unit: {formatCurrency(item.unit_price)}</span>
                    <span className="font-semibold text-[#363146]">
                      Total: {formatCurrency(item.total)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteItem(item.id)}
                  className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#FFE5E5] transition-colors shrink-0">
                  <TrashIcon />
                </button>
              </div>
            ))}

            {/* Draft item — one field per row, per design */}
            <div className="flex flex-col">
              <div className="px-4 py-4 bg-white text-center">
                <label className="block text-sm font-semibold text-[#363146] mb-2">
                  Description
                </label>
                <input
                  type="text"
                  placeholder="Item description"
                  value={draftItem.description}
                  onChange={(e) =>
                    setDraftItem({ ...draftItem, description: e.target.value })
                  }
                  className="w-full text-center outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-sm border border-[#DFDFEA] rounded px-3 py-2.5 text-sm"
                />
              </div>

              <div className="px-4 py-4 bg-[#FBFBFB] text-center">
                <label className="block text-sm font-semibold text-[#363146] mb-2">
                  Quantity
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="0.00"
                  value={draftItem.qty}
                  onChange={(e) =>
                    setDraftItem({ ...draftItem, qty: e.target.value })
                  }
                  className="w-full text-center outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-sm border border-[#DFDFEA] rounded px-3 py-2.5 text-sm"
                />
              </div>

              <div className="px-4 py-4 bg-white text-center">
                <label className="block text-sm font-semibold text-[#363146] mb-2">
                  Unit Price
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={draftItem.unitPriceDisplay}
                  onChange={handleUnitPriceChange}
                  className="w-full text-center outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-sm border border-[#DFDFEA] rounded px-3 py-2.5 text-sm"
                />
              </div>

              <div className="px-4 py-4 bg-[#FBFBFB] text-center">
                <label className="block text-sm font-semibold text-[#363146] mb-2">
                  Total
                </label>
                <input
                  type="text"
                  placeholder="0.00"
                  readOnly
                  value={
                    draftTotal > 0
                      ? draftTotal.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : ""
                  }
                  className="w-full text-center outline-none transition-all duration-200 bg-white text-(--color-text-body) placeholder:text-[#A8A3BC] placeholder:text-sm border border-[#DFDFEA] rounded px-3 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={handleAddLineItem}
            className="w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-semibold transition-colors bg-[#EEEEF4] text-[#363146] hover:bg-[#E5E7EB]">
            Add Line Item
          </button>
        </div>

        {errors.items && (
          <p className="text-xs text-red-500 mt-2">{errors.items.message}</p>
        )}
      </div>

      {/* Additional Notes */}
      <div className="mb-8">
        <Controller
          name="notes"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <Textarea
              {...field}
              label="Additional Notes"
              optional
              placeholder="Enter additional notes"
              errorMessage={error?.message}
            />
          )}
        />
        <p className="text-xs text-[#64748B] text-right mt-1">
          {watch("notes")?.length ?? 0}/500
        </p>
      </div>

      {/* Amount Summary */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-[#363146] mb-4">
          Amount Summary
        </h3>
        <div className="space-y-4">
          <Controller
            name="tax"
            control={control}
            render={({
              field: { onChange, value, ...rest },
              fieldState: { error },
            }) => (
              <Input
                {...rest}
                name="tax"
                type="number"
                label="Tax Rate %"
                optional
                placeholder="0"
                value={value ?? 0}
                onChange={(e) => {
                  onChange(parseFloat(e.target.value) || 0);
                }}
                errorMessage={error?.message}
              />
            )}
          />
          <Controller
            name="discount"
            control={control}
            render={({
              field: { onChange, value, ...rest },
              fieldState: { error },
            }) => (
              <Input
                {...rest}
                name="discount"
                type="number"
                label="Discount %"
                optional
                placeholder="0"
                value={value ?? 0}
                onChange={(e) => {
                  onChange(parseFloat(e.target.value) || 0);
                }}
                errorMessage={error?.message}
              />
            )}
          />
        </div>
      </div>

      {/* Client Pays Fee */}
      {/* <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-[#1D1A27]">
            Client Pays Transaction fee
          </h3>
          <Controller
            name="client_pays_fee"
            control={control}
            render={({ field: { onChange, value } }) => (
              <Toggle checked={value ?? false} onChange={onChange} />
            )}
          />
        </div>
        <div className="bg-[#FBFBFB] rounded border border-[#E5E7EB] p-4 flex items-center justify-between text-sm">
          <span className="text-[#64748B] font-medium">
            Transaction fee: 5%
          </span>
          <span className="text-[#64748B] font-medium">
            Client pays: {formatCurrency(finalTotal)}
          </span>
          <span className="text-[#64748B] font-medium">
            You receive: {formatCurrency(amountYouReceive)}
          </span>
        </div>
      </div> */}

      {/* Totals */}
      <div className="mb-8 pt-6 border-t border-[#E5E7EB] space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#64748B]">Subtotal</span>
          <span className="text-[#363146] font-medium">
            {formatCurrency(apiTotals.subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#64748B]">Transaction Fee</span>
          <span className="text-[#363146] font-medium">
            {formatCurrency(transactionFee)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#64748B]">Tax ({tax}%)</span>
          <span className="text-[#363146] font-medium">
            {formatCurrency(apiTotals.tax)}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#64748B]">Discount ({discount}%)</span>
          <span className="text-[#363146] font-medium">
            -{formatCurrency(apiTotals.discount)}
          </span>
        </div>

        <div className="h-[1px] w-full bg-[#E5E7EB] my-4"></div>

        <div className="flex items-center justify-between">
          <span className="text-base text-[#1D1A27] font-semibold">Total</span>
          <span className="text-base text-[#1D1A27] font-semibold">
            {formatCurrency(finalTotal)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;
