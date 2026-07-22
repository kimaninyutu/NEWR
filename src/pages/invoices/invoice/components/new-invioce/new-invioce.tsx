import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { format, parseISO } from "date-fns";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckIcon } from "@/components/shared/icons";
import BusinessInfo from "./business-info";
import ClientInfo from "./client-info";
import InvoiceDetails from "./invoice-details";
import ServiceDetails from "./service-details";
import ReviewInvoice from "./review-invoice";
import Loading from "@/components/shared/loading";
import SuccessModal from "@/components/shared/success-modal";
import {
  invoiceFullSchema,
  type InvoiceFullType,
  INVOICE_STEP_FIELDS,
} from "@/utils/lib/form-validation/invoice-validation";
import { invoiceService } from "@/api/services/invoice.services";
import { useSelector } from "react-redux";
import { selectBusinessId } from "@/utils/lib/store/business-store/businessSlice";
import type {
  CreateInvoicePayload,
  Invoice,
  PaymentOptionPayload,
} from "@/utils/lib/types/invoice.types";
import { useToast } from "@/utils/hooks/useToast";
import { getErrorMessage } from "@/utils/lib/error-utils";
import { scrollToTop } from "@/utils/utils";

const steps = [
  "Business Info",
  "Client Info",
  "Invoice Details",
  "Service Details",
  "Review",
];

const initialValues: InvoiceFullType = {
  // Business Info
  company_name: "",
  business_email: "",
  billing_address: "",
  business_country: "",
  business_state: "",
  business_city: "",
  business_zip_code: "",
  company_logo: null,

  // Client Info
  selected_client_id: "",
  client_name: "",
  client_email: "",
  client_currency: "",
  client_address: "",
  client_country: "",
  client_state: "",
  client_city: "",
  client_zip_code: "",
  save_client: false,

  // Invoice Details
  invoice_number: "", // left blank so the server assigns a sequential number on send
  invoice_title: "",
  currency: "",
  issue_date: "",
  due_date: "",
  reminder: "none",
  payment_receiving_currencies: [],
  payment_receiving_methods: {},
  deposit_wallet: "",

  // Service Details
  items: [],
  notes: "",
  tax: 0,
  discount: 0,
  subtotal: 0,
  total: 0,
  payment_method: "",
  client_pays_fee: false,
};

// Maps a fetched draft invoice back into the builder's form shape.
// accountCurrencyMap resolves payment_options[].account_id to a wallet currency.
const mapInvoiceToForm = (
  invoice: Invoice,
  accountCurrencyMap: Record<string, string>,
): InvoiceFullType => {
  const receivingMethods: Record<string, string[]> = {};
  invoice.payment_options?.forEach(({ account_id, method }) => {
    const walletCurrency = accountCurrencyMap[account_id];
    if (!walletCurrency) return;
    if (!receivingMethods[walletCurrency])
      receivingMethods[walletCurrency] = [];
    if (!receivingMethods[walletCurrency].includes(method)) {
      receivingMethods[walletCurrency].push(method);
    }
  });

  return {
    company_name: invoice.billing_info?.company_name ?? "",
    business_email: invoice.billing_info?.email ?? "",
    billing_address: invoice.billing_info?.address ?? "",
    business_country: invoice.billing_info?.country ?? "",
    business_state: invoice.billing_info?.state ?? "",
    business_city: invoice.billing_info?.city ?? "",
    business_zip_code: invoice.billing_info?.zip_code ?? "",
    company_logo: invoice.logo_url ?? null,

    selected_client_id: invoice.client_id ?? "",
    client_name: invoice.client?.company_name ?? "",
    client_email: invoice.client?.email ?? "",
    client_currency: invoice.client?.currency ?? "",
    client_address: invoice.client?.billing_address ?? "",
    client_country: invoice.client?.country ?? "",
    client_state: invoice.client?.state ?? "",
    client_city: invoice.client?.city ?? "",
    client_zip_code: invoice.client?.zip_code ?? "",
    save_client: false,

    invoice_number: invoice.invoice_number ?? "",
    invoice_title: invoice.title ?? "",
    currency: invoice.currency,
    issue_date: "",
    due_date: invoice.due_date
      ? format(parseISO(invoice.due_date), "yyyy-MM-dd")
      : "",
    reminder: invoice.reminder_preset ?? "none",
    payment_receiving_currencies: Object.keys(receivingMethods),
    payment_receiving_methods: receivingMethods,
    deposit_wallet: invoice.auto_convert_on_payment
      ? (invoice.auto_convert_target_account_id ?? "")
      : "",

    items: invoice.line_items.map((item) => ({
      id: item.line_item_id,
      description: item.description,
      quantity: parseFloat(item.quantity) || 0,
      unit_price: parseFloat(item.unit_amount.amount) || 0,
      total: parseFloat(item.total.amount) || 0,
    })),
    notes: invoice.notes ?? "",
    tax: invoice.tax_rate_bps / 100,
    discount: invoice.discount_rate_bps / 100,
    subtotal: parseFloat(invoice.subtotal?.amount) || 0,
    total: parseFloat(invoice.total?.amount) || 0,
    payment_method: "",
    client_pays_fee: false,
  };
};

const NewInvoice = () => {
  const businessId = useSelector(selectBusinessId) as string;
  const navigate = useNavigate();
  const { id: editInvoiceId } = useParams<{ id: string }>();
  const isEditMode = Boolean(editInvoiceId);
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitMode, setSubmitMode] = useState<"send" | "draft">("send");
  const [loadingInvoice, setLoadingInvoice] = useState(isEditMode);
  const { showSuccess: toastSuccess, showError: toastError } = useToast();

  const methods = useForm<InvoiceFullType>({
    resolver: zodResolver(invoiceFullSchema),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit } = methods;

  // Edit mode: load the draft and prefill the form. Only drafts can be edited.
  useEffect(() => {
    if (!isEditMode || !businessId || !editInvoiceId) return;
    let ignore = false;

    const loadInvoice = async () => {
      try {
        const [invoiceRes, optionsRes] = await Promise.all([
          invoiceService.getInvoice(businessId, editInvoiceId),
          invoiceService.getPaymentOptions(businessId),
        ]);
        if (ignore) return;

        const invoice = invoiceRes.data.data;
        if (invoice.status !== "draft") {
          toastError("Only draft invoices can be edited");
          navigate(`/invoices/${editInvoiceId}`);
          return;
        }

        const accountCurrencyMap: Record<string, string> = {};
        optionsRes.data.data.wallets.forEach((wallet) => {
          accountCurrencyMap[wallet.account_id] = wallet.currency;
        });

        methods.reset(mapInvoiceToForm(invoice, accountCurrencyMap));
      } catch (error) {
        if (!ignore) {
          toastError(getErrorMessage(error));
          navigate("/invoices");
        }
      } finally {
        if (!ignore) setLoadingInvoice(false);
      }
    };

    void loadInvoice();
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode, businessId, editInvoiceId]);

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;

  // The stepper doesn't change the URL, so DashboardLayout's route-based
  // scroll reset never fires between steps — reset the actual scroll
  // container (its <main>) here instead.
  useEffect(() => {
    scrollToTop("dashboard-scroll-container");
  }, [activeStep]);

  const handleNext = async () => {
    const fieldsToValidate = INVOICE_STEP_FIELDS[activeStep];
    const isValid = await trigger(fieldsToValidate);

    if (!isValid) return;

    if (isLastStep) {
      handleSubmit((data) => onSubmit(data, false))();
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  // Drafts only need what the API requires: a currency and a client.
  // All other fields stay optional until the invoice is sent.
  const handleSaveDraft = async () => {
    const isValid = await trigger(["currency", "client_name", "client_email"]);
    if (!isValid) {
      const { errors } = methods.formState;
      if (errors.client_name || errors.client_email) {
        setActiveStep(1);
      } else if (errors.currency) {
        setActiveStep(2);
      }
      toastError("A client and currency are required to save a draft");
      return;
    }
    await onSubmit(methods.getValues(), true);
  };

  const onSubmit = async (data: InvoiceFullType, isDraft = false) => {
    setSubmitMode(isDraft ? "draft" : "send");
    setIsSubmitting(true);
    try {
      // if (data.company_logo instanceof File) {
      //   const file = data.company_logo;
      //   const presigned = await invoiceService.getLogoUploadUrl(
      //     businessId,
      //     file.type,
      //   );
      //   const { upload_url, public_url } = presigned.data.data;

      //   const uploadRes = await fetch(upload_url, {
      //     method: "PUT",
      //     headers: { "Content-Type": file.type },
      //     body: file,
      //   });
      //   if (!uploadRes.ok) throw new Error("Failed to upload logo");

      //   logo_url = public_url;
      // } else if (typeof data.company_logo === "string" && data.company_logo) {
      //   logo_url = data.company_logo;
      // }
      let logo_url = "";
      if (data.company_logo instanceof File) {
        const uploaded = await invoiceService.uploadLogo(
          businessId,
          data.company_logo,
        );
        logo_url = uploaded.data.data.url;
      } else if (typeof data.company_logo === "string" && data.company_logo) {
        logo_url = data.company_logo;
      }

      const payload: CreateInvoicePayload = {
        currency: data.currency,
        tax_rate_bps: Math.round((data.tax || 0) * 100),
        discount_rate_bps: Math.round((data.discount || 0) * 100),
      };

      if (data.invoice_title) payload.title = data.invoice_title;
      if (data.due_date) payload.due_date = data.due_date;
      if (data.notes) payload.notes = data.notes;
      if (data.invoice_number) payload.invoice_number = data.invoice_number;
      if (logo_url) payload.logo_url = logo_url;

      // Billing info override mapping
      if (data.company_name) payload.billing_company_name = data.company_name;
      if (data.business_email) payload.billing_email = data.business_email;
      if (data.billing_address) payload.billing_address = data.billing_address;
      if (data.business_country)
        payload.billing_country = data.business_country;
      if (data.business_state) payload.billing_state = data.business_state;
      if (data.business_city) payload.billing_city = data.business_city;
      if (data.business_zip_code)
        payload.billing_zip_code = data.business_zip_code;

      if (data.selected_client_id) {
        payload.client_id = data.selected_client_id;
      } else {
        payload.client = {
          company_name: data.client_name || "",
          email: data.client_email || "",
        };
      }

      if (data.items?.length) {
        payload.line_items = data.items.map((item) => ({
          description: item.description,
          quantity: item.quantity.toString(),
          unit_amount: item.unit_price.toString(),
        }));
      }

      if (
        data.payment_receiving_methods &&
        Object.keys(data.payment_receiving_methods).length > 0
      ) {
        const paymentRes = await invoiceService.getPaymentOptions(businessId);
        const wallets = paymentRes.data.data.wallets;

        const selectedMethods: PaymentOptionPayload[] = [];
        Object.entries(data.payment_receiving_methods).forEach(
          ([currencyCode, methods]) => {
            const matchingWallet = wallets.find(
              (w) => w.currency === currencyCode,
            );
            if (matchingWallet) {
              methods.forEach((method) => {
                selectedMethods.push({
                  account_id: matchingWallet.account_id,
                  method,
                });
              });
            }
          },
        );

        if (selectedMethods.length > 0) {
          payload.payment_options = selectedMethods;
        }
      }

      if (data.deposit_wallet) {
        payload.auto_convert_on_payment = true;
        payload.auto_convert_target_account_id = data.deposit_wallet;
      }

      let invoiceId: string;
      let successMessage: string;

      if (isEditMode && editInvoiceId) {
        const updateRes = await invoiceService.updateInvoice(
          businessId,
          editInvoiceId,
          payload,
        );
        invoiceId = editInvoiceId;
        successMessage = updateRes.data.message || "Invoice draft updated";
      } else {
        const createRes = await invoiceService.createInvoice(
          businessId,
          payload,
        );
        invoiceId = createRes.data.data.invoice_id;
        successMessage = createRes.data.message || "Invoice saved as draft";
      }

      if (!isDraft) {
        const sendRes = await invoiceService.sendInvoice(businessId, invoiceId);
        successMessage =
          sendRes.data.message || "Invoice created and sent successfully";
      }

      toastSuccess(successMessage);
      setShowSuccess(true);
    } catch (error) {
      console.error("Failed to submit invoice:", error);
      toastError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return <BusinessInfo />;
      case 1:
        return <ClientInfo />;
      case 2:
        return <InvoiceDetails />;
      case 3:
        return <ServiceDetails />;
      case 4:
        return <ReviewInvoice />;
      default:
        return <BusinessInfo />;
    }
  };

  if (loadingInvoice) {
    return (
      <div className="flex justify-center items-center h-full">
        <img
          src="/assets/Loader.svg"
          alt="loader"
          className="animate-spin mb-4"
        />
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-5">
              <span
                onClick={() => navigate("/invoices")}
                className="cursor-pointer">
                <ArrowLeft />
              </span>
              <p className="text-[20px] font-semibold text-[#1D1A27]">
                {isEditMode ? "Edit Invoice" : "New Invoice"}
              </p>
            </div>
            <p className="text-base font-medium text-[#514A68]">
              {isEditMode
                ? "Update and send your draft invoice"
                : "Create and Send a new invoice"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSaveDraft()}
            className="flex items-center gap-2 px-3 py-[7px] rounded transition-colors whitespace-nowrap text-[#363146] bg-[#EEEEF4] hover:bg-[#E5E7EB]">
            Save as Draft
          </button>
        </div>

        <div className="mt-10">
          {/* Stepper */}
          <div className="flex items-center justify-between mb-10 cursor-pointer">
            {steps.map((step, index) => {
              const isActive = index === activeStep;
              const isCompleted = index < activeStep;
              return (
                <div
                  key={step}
                  className="flex items-center flex-1 last:flex-none">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                        isActive || isCompleted
                          ? "bg-[#3C329D] text-white"
                          : "bg-[#F3F4F6] text-[#8B83A4]"
                      }`}>
                      {isCompleted ? <CheckIcon /> : index + 1}
                    </div>
                    <span
                      className={`whitespace-nowrap text-base hidden md:block ${
                        isActive || isCompleted
                          ? "font-semibold text-[#3C329D]"
                          : "text-[#363146]"
                      }`}>
                      {step}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex items-center justify-center h-[2px] w-4 mx-4 rounded-full ${
                        isCompleted ? "bg-[#3C329D]" : "bg-[#E5E7EB]"
                      }`}></div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="w-full md:max-w-3xl mx-auto">
            {renderStep()}

            {/* Navigation Buttons */}
            <div className="flex items-center gap-4 mt-6">
              {!isFirstStep && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 py-2.5 rounded-lg font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#E5E7EB] transition-colors text-sm">
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting}
                className="flex-1 py-2.5 rounded font-semibold text-white bg-[#3C329D] hover:bg-[#342a8d] transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed">
                {isSubmitting
                  ? "Submitting..."
                  : isLastStep
                    ? "Send Invoice"
                    : "Continue"}
              </button>
            </div>
          </div>
        </div>

        {isSubmitting && (
          <Loading
            message={
              submitMode === "draft"
                ? "Saving invoice draft"
                : `Sending invoice mail to ${methods.getValues("client_name") || "Client"}`
            }
          />
        )}

        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
            <div className="bg-white rounded-xl w-[400px] p-2 shadow-xl">
              <SuccessModal
                isOpen={showSuccess}
                message={
                  submitMode === "draft"
                    ? isEditMode
                      ? "Your invoice draft has been updated."
                      : "Your invoice has been saved as a draft."
                    : `Your invoice has been successfully sent to ${methods.getValues("client_name") || "Client"}.`
                }
                title={submitMode === "draft" ? "Draft saved" : "Invoice sent"}
                onClose={() => {
                  setShowSuccess(false);
                  navigate("/invoices");
                }}
              />
            </div>
          </div>
        )}
      </>
    </FormProvider>
  );
};

export default NewInvoice;
