import { forwardRef, useId } from "react";
import Input, { type InputProps } from "./input";

interface CityInputProps extends Omit<InputProps, "list"> {
  options: { label: string; value: string }[];
}

// The country-state-city list is incomplete for many regions (e.g. Lagos LGAs), so cities are typed
// freely with the known ones offered as suggestions.
const CityInput = forwardRef<HTMLInputElement, CityInputProps>(({ options, ...props }, ref) => {
  const listId = useId();
  return (
    <>
      <Input ref={ref} list={listId} autoComplete="off" {...props} />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option.value} value={option.value} />
        ))}
      </datalist>
    </>
  );
});

CityInput.displayName = "CityInput";

export default CityInput;
