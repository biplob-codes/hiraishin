import { Loader } from "lucide-react";
import { Button } from "./button";

interface Props {
  isPending: boolean;
  onClick?: () => void;
  title: string;
  pendingTitle?: string;
  classNames?: string;
}

const SubmitButton = ({
  isPending,
  onClick,
  pendingTitle,
  title,
  classNames,
}: Props) => {
  return (
    <Button onClick={onClick} disabled={isPending} className={classNames}>
      {isPending ? (
        <>
          <Loader className="h-4 w-4 animate-spin" />
          {pendingTitle}
        </>
      ) : (
        title
      )}
    </Button>
  );
};

export default SubmitButton;
