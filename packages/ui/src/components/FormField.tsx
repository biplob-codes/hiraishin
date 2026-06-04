import InlineFieldError from "./InlineFieldError";
import { Input } from "./input";
import { Label } from "./label";
interface FormFieldProps {
  label: string;
  name: string;
  type: "text" | "email" | "password";
  autoComplete?: string;
  defaultValue?: string;
  disabled?: boolean;
  placeholder?: string;
  errorMessages?: string[];
}
const FormField = ({
  label,
  name,
  type,
  autoComplete,
  defaultValue,
  disabled,
  placeholder,
  errorMessages,
}: FormFieldProps) => {
  return (
    <div>
      <Label
        htmlFor={name}
        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
      >
        {label}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue ?? ""}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={!!errorMessages?.length}
        className={`rounded-sm focus:ring-0 border-zinc-400 dark:border-zinc-700 focus-visible:ring-zinc-300 dark:focus-visible:ring-zinc-700 ${errorMessages?.length && "border-destructive focus-visible:ring-destructive"}`}
      />
      <InlineFieldError messages={errorMessages} />
    </div>
  );
};

export default FormField;
//
