"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import InlineFieldError from "./InlineFieldError";
import { Input } from "./input";
import { Label } from "./label";

interface PasswordFieldProps {
  label?: string;
  name?: string;
  autoComplete?: string;
  disabled?: boolean;
  placeholder?: string;
  errorMessages?: string[];
}

const PasswordField = ({
  label,
  name,
  autoComplete,
  disabled,
  placeholder,
  errorMessages,
}: PasswordFieldProps) => {
  const [show, setShow] = useState(false);

  return (
    <div>
      <Label
        htmlFor={name || "password"}
        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
      >
        {label || "Password"}
      </Label>
      <div className="relative">
        <Input
          id={name || "password"}
          name={name || "password"}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={!!errorMessages?.length}
          className={`rounded-sm focus:ring-0 border-zinc-400 dark:border-zinc-700 focus-visible:ring-zinc-300 dark:focus-visible:ring-zinc-700 pr-10 ${errorMessages?.length && "border-destructive focus-visible:ring-destructive"}`}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      <InlineFieldError messages={errorMessages} />
    </div>
  );
};

export default PasswordField;
