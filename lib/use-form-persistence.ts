"use client";

import { useEffect, useRef } from "react";

type StoredValue = string | string[];

function captureFormValues(form: HTMLFormElement): Record<string, StoredValue> {
  const values: Record<string, StoredValue> = {};

  for (const element of Array.from(form.elements)) {
    if (
      !(element instanceof HTMLInputElement) &&
      !(element instanceof HTMLTextAreaElement) &&
      !(element instanceof HTMLSelectElement)
    ) {
      continue;
    }

    if (!element.name) {
      continue;
    }

    if (element instanceof HTMLInputElement) {
      if (element.type === "file") {
        continue;
      }

      if (element.type === "checkbox") {
        const current = values[element.name];
        const list = Array.isArray(current) ? current : [];
        if (element.checked) {
          list.push(element.value);
        }
        values[element.name] = list;
        continue;
      }

      if (element.type === "radio") {
        if (element.checked) {
          values[element.name] = element.value;
        }
        continue;
      }

      values[element.name] = element.value;
      continue;
    }

    if (element instanceof HTMLTextAreaElement) {
      values[element.name] = element.value;
      continue;
    }

    if (element.multiple) {
      values[element.name] = Array.from(element.selectedOptions).map(
        (option) => option.value,
      );
    } else {
      values[element.name] = element.value;
    }
  }

  return values;
}

function restoreFormValues(
  form: HTMLFormElement,
  values: Record<string, StoredValue>,
) {
  for (const element of Array.from(form.elements)) {
    if (
      !(element instanceof HTMLInputElement) &&
      !(element instanceof HTMLTextAreaElement) &&
      !(element instanceof HTMLSelectElement)
    ) {
      continue;
    }

    if (!element.name || element instanceof HTMLInputElement && element.type === "file") {
      continue;
    }

    const value = values[element.name];

    if (element instanceof HTMLInputElement) {
      if (element.type === "checkbox") {
        const list = Array.isArray(value) ? value : [];
        element.checked = list.includes(element.value);
        continue;
      }

      if (element.type === "radio") {
        element.checked = value === element.value;
        continue;
      }

      if (typeof value === "string") {
        element.value = value;
      }

      continue;
    }

    if (element instanceof HTMLTextAreaElement) {
      if (typeof value === "string") {
        element.value = value;
      }

      continue;
    }

    if (element.multiple) {
      const list = Array.isArray(value) ? value : [];
      for (const option of Array.from(element.options)) {
        option.selected = list.includes(option.value);
      }
      continue;
    }

    if (typeof value === "string") {
      element.value = value;
    }
  }
}

export function useFormPersistence(state: { error: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const valuesRef = useRef<Record<string, StoredValue>>({});

  function capture() {
    if (formRef.current) {
      valuesRef.current = captureFormValues(formRef.current);
    }
  }

  useEffect(() => {
    if (!state.error || !formRef.current) {
      return;
    }

    const form = formRef.current;
    const values = valuesRef.current;
    const timeout = window.setTimeout(() => {
      restoreFormValues(form, values);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [state]);

  return { formRef, capture };
}
