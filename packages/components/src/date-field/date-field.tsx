"use client"

import type {
  DateInputVariantProps,
  SlotsToClasses,
} from "@opengovsg/oui-theme"
import {
  composeRenderProps,
  composeTailwindRenderProps,
  dateInputStyles,
  dateSegmentStyles,
} from "@opengovsg/oui-theme"
import { useMemo } from "react"
import type {
  DateFieldProps as AriaDateFieldProps,
  DateInputProps as AriaDateInputProps,
  DateValue,
  ValidationResult,
} from "react-aria-components"
import {
  DateField as AriaDateField,
  DateInput as AriaDateInput,
  DateSegment,
} from "react-aria-components"

import { Description, FieldError, Label } from "../field"
import { mapPropsVariants } from "../system/utils"

export interface DateFieldProps<T extends DateValue>
  extends AriaDateFieldProps<T>, DateInputVariantProps {
  label?: string
  description?: string
  errorMessage?: string | ((validation: ValidationResult) => string)
  classNames?: SlotsToClasses<
    "base" | "label" | "input" | "description" | "error"
  >
  inputProps?: DateInputProps
}

export function DateField<T extends DateValue>(
  originalProps: DateFieldProps<T>,
) {
  const [
    {
      inputProps,
      label,
      description,
      errorMessage,
      className,
      classNames,
      ...props
    },
    variantProps,
  ] = useMemo(
    () => mapPropsVariants(originalProps, dateInputStyles.variantKeys),
    [originalProps],
  )

  return (
    <AriaDateField
      // Datadog RUM: mask the value in session replay and name clicks after
      // the field name. Set before props so callers can override.
      data-dd-privacy="mask"
      data-dd-action-name={props.name}
      {...props}
      isDisabled={variantProps.isDisabled}
      className={composeTailwindRenderProps(
        className ?? classNames?.base,
        "flex w-full flex-col gap-2",
      )}
    >
      {label && (
        <Label size={variantProps.size} className={classNames?.label}>
          {label}
        </Label>
      )}
      <DateInput
        {...variantProps}
        {...inputProps}
        className={classNames?.input ?? inputProps?.className}
      />
      {description && (
        <Description
          size={variantProps.size}
          className={classNames?.description}
        >
          {description}
        </Description>
      )}
      <FieldError size={variantProps.size} className={classNames?.error}>
        {errorMessage}
      </FieldError>
    </AriaDateField>
  )
}

export interface DateInputProps
  extends Omit<AriaDateInputProps, "children">, DateInputVariantProps {
  label?: string
  description?: string
  errorMessage?: string | ((validation: ValidationResult) => string)
  classNames?: SlotsToClasses<"base" | "segment">
}

export function DateInput(originalProps: DateInputProps) {
  const [{ className, classNames, ...props }, variantProps] = useMemo(
    () => mapPropsVariants(originalProps, dateInputStyles.variantKeys),
    [originalProps],
  )

  return (
    <AriaDateInput
      className={composeRenderProps(
        className ?? classNames?.base,
        (className, renderProps) => {
          return dateInputStyles({
            ...variantProps,
            ...renderProps,
            className,
          })
        },
      )}
      {...props}
    >
      {(segment) => (
        <DateSegment
          segment={segment}
          className={composeRenderProps(
            classNames?.segment,
            (className, renderProps) =>
              dateSegmentStyles({
                isEditable: segment.isEditable,
                ...renderProps,
                className,
              }),
          )}
        />
      )}
    </AriaDateInput>
  )
}
