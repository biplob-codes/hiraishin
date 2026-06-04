import { AlertCircle } from "lucide-react";
interface Props {
  messages?: string[];
}
const InlineFieldError = ({ messages }: Props) => {
  if (!messages?.length) return null;
  return (
    <p
      className="flex items-center gap-1.5 text-sm text-destructive mt-1.5"
      role="alert"
    >
      <AlertCircle className="size-3.5 shrink-0" />
      {messages[0]}
    </p>
  );
};

export default InlineFieldError;
