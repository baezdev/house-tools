import { useState } from "react";

type Rule = (value: string) => string | null;

export function useForm(
  defaultFormValues: Record<string, string>,
  rules?: Record<string, Rule>,
) {
  const [formValues, setFormValues] = useState({
    ...defaultFormValues,
  });
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field: string, text: string) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: text,
    }));

    if (submitted) {
      const error = rules?.[field]?.(text) ?? null;
      setErrors((prev) => ({
        ...prev,
        [field]: error,
      }));
    }
  };

  const resetForm = () => {
    setFormValues({
      ...defaultFormValues,
    });
    setErrors({});
    setSubmitted(false);
  };

  const validate = () => {
    if (!rules) return true;

    const newErrors: Record<string, string | null> = {};
    let isValid = true;

    for (const field in rules) {
      const error = rules[field](formValues[field]);
      newErrors[field] = error;

      if (error) isValid = false;
    }

    setErrors(newErrors);
    setSubmitted(true);
    return isValid;
  };

  return {
    formValues,
    handleChange,
    resetForm,
    validate,
    errors,
  };
}
