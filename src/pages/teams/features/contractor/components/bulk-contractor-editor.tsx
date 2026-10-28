import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
} from "react-hook-form";
import Modal from "@/components/shared/modal";
import Button from "@/components/shared/form/button";
import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import PhoneInput from "@/components/shared/form/phone-input";
import { CloseIcon } from "@/components/shared/icons";
import {
  contractorErrors,
  importFieldOptions,
  type BulkContractor,
} from "../bulk-contractors";
import {
  useHiringMetadata,
  useHireCountryConfiguration,
  selectOptions,
} from "../../../hooks/hiring-form-context";

export default function BulkContractorEditor({
  row,
  rows,
  onClose,
  onSave,
}: {
  row: BulkContractor;
  rows: BulkContractor[];
  onClose: () => void;
  onSave: (row: BulkContractor) => void;
}) {
  const metadata = useHiringMetadata();
  const methods = useForm<BulkContractor>({
    defaultValues: row,
    mode: "onChange",
    resolver: (values) => {
      const problems = contractorErrors(values, rows, metadata);
      const errors: FieldErrors<BulkContractor> = {};
      for (const [field, message] of problems)
        errors[field] = { type: "validate", message };
      return problems.size ? { values: {}, errors } : { values, errors: {} };
    },
  });
  const country = useWatch({ control: methods.control, name: "country" });
  const configuration = useHireCountryConfiguration(country);
  return (
    <Modal
      isOpen
      onClose={onClose}
      className="max-w-[440px] rounded-[3px]"
      overlayClassName="bg-black/20 backdrop-blur-none"
    >
      <form
        onSubmit={methods.handleSubmit(onSave)}
        className="max-h-[90vh] space-y-5 overflow-y-auto p-6 body-sm text-(--color-text-body)"
      >
        <div className="flex items-center justify-between">
          <h2 className="body-md-semibold">Contractor Details</h2>
          <button
            type="button"
            aria-label="Close contractor details"
            onClick={onClose}
          >
            <CloseIcon color="var(--color-text-error)" />
          </button>
        </div>
        {metadata.import_columns.map((column) => (
          <Controller
            key={column.key}
            name={column.key}
            control={methods.control}
            render={({ field, fieldState }) => {
              const options =
                column.key === "state_province"
                  ? configuration.data?.provinces
                  : importFieldOptions(column.key, metadata);
              if (column.key === "phone")
                return (
                  <PhoneInput
                    {...field}
                    label={column.label}
                    optional={!column.required}
                    allowedCountries={metadata.supported_countries.map(
                      (item) => item.key,
                    )}
                    defaultCountry={metadata.supported_countries[0]?.key}
                    errorMessage={fieldState.error?.message}
                  />
                );
              if (options)
                return (
                  <Select
                    {...field}
                    label={column.label}
                    optional={!column.required}
                    options={selectOptions(options)}
                    errorMessage={fieldState.error?.message}
                    onChange={(event) => {
                      field.onChange(event);
                      if (column.key === "country")
                        methods.setValue("state_province", "", {
                          shouldValidate: true,
                        });
                    }}
                  />
                );
              return (
                <Input
                  {...field}
                  label={column.label}
                  optional={!column.required}
                  type={
                    column.key.endsWith("date")
                      ? "date"
                      : column.key === "email"
                        ? "email"
                        : "text"
                  }
                  errorMessage={fieldState.error?.message}
                />
              );
            }}
          />
        ))}
        {configuration.error && (
          <div role="alert">
            <p>{configuration.error}</p>
            <button
              type="button"
              className="underline"
              onClick={configuration.retry}
            >
              Try again
            </button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-6">
          <Button size="SMALL" color="WHITE" onClick={onClose}>
            Cancel
          </Button>
          <Button size="SMALL" type="submit">
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}
