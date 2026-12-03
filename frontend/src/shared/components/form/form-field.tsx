import type { ReactNode } from "react";
import { FormLabel } from "./form-label";
import { FormMessage } from "./form-message";

// 라벨 + 입력칸 + 아래 문구 한 묶음(관리자 폼). 오류가 있으면 오류 문구, 없으면 도움말을 보여 준다.
type FormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  help?: string;
  error?: string;
  children: ReactNode;
};

export function FormField(props: FormFieldProps) {
  const { id, label, required, help, error, children } = props;
  return (
    <div className="flex flex-col gap-2">
      <FormLabel htmlFor={id} required={required}>
        {label}
      </FormLabel>
      {children}
      {error ? (
        <FormMessage status="error">{error}</FormMessage>
      ) : (
        help && <FormMessage status="help">{help}</FormMessage>
      )}
    </div>
  );
}
