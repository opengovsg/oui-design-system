"use client"

import type {
  CheckboxSlots,
  FieldErrorSlots,
  SlotsToClasses,
  SlotsToClassesWithRenderProps,
  VariantProps,
} from "@opengovsg/oui-theme"
import { checkboxGroupStyles, checkboxStyles } from "@opengovsg/oui-theme"
import { Check, Minus } from "lucide-react"
import type {
  CheckboxGroupProps as AriaCheckboxGroupProps,
  CheckboxProps as AriaCheckboxProps,
  CheckboxRenderProps,
  ValidationResult,
} from "react-aria-components"
import {
  Checkbox as AriaCheckbox,
  CheckboxGroup as AriaCheckboxGroup,
  composeRenderProps,
  Provider,
} from "react-aria-components"

import { Description, FieldError, Label } from "../field"
import { renderChildren } from "../system/react-utils/children"
import { mapPropsVariants } from "../system/utils"
import {
  CheckboxGroupStyleContext,
  useCheckboxGroupStyleContext,
} from "./checkbox-group-style-context"

export interface CheckboxProps
  extends AriaCheckboxProps, VariantProps<typeof checkboxStyles> {
  classNames?: SlotsToClassesWithRenderProps<CheckboxSlots, CheckboxRenderProps>
}

export const Checkbox = ({
  classNames,
  className,
  ...originalProps
}: CheckboxProps) => {
  const [props, variants] = mapPropsVariants(
    originalProps,
    checkboxStyles.variantKeys,
  )
  const context = useCheckboxGroupStyleContext()
  const styles = checkboxStyles({ size: context?.size, ...variants })
  return (
    <AriaCheckbox
      // Datadog RUM: mask the checked state, but keep the option copy readable
      // since it is usually a fixed list. Wrap a dynamic label in
      // `<span data-dd-privacy="mask">` to mask it.
      data-dd-privacy="mask"
      data-dd-action-name={props.name}
      {...props}
      isDisabled={variants.isDisabled}
      isInvalid={variants.isInvalid}
      isSelected={variants.isSelected}
      className={composeRenderProps(
        className ?? classNames?.base,
        (className, renderProps) => styles.base({ ...renderProps, className }),
      )}
    >
      {(renderProps) => {
        const { isSelected, isIndeterminate, ...restRenderProps } = renderProps
        return (
          <>
            <div
              className={styles.box({
                isSelected: isSelected || isIndeterminate,
                ...restRenderProps,
                className: renderChildren(renderProps, classNames?.box),
              })}
            >
              {isIndeterminate ? (
                <Minus
                  aria-hidden
                  className={styles.icon({
                    className: renderChildren(renderProps, classNames?.icon),
                  })}
                />
              ) : isSelected ? (
                <Check
                  aria-hidden
                  className={styles.icon({
                    className: renderChildren(renderProps, classNames?.icon),
                  })}
                />
              ) : null}
            </div>
            {props.children != null && (
              <span className="contents" data-dd-privacy="allow">
                {renderChildren(renderProps, props.children)}
              </span>
            )}
          </>
        )
      }}
    </AriaCheckbox>
  )
}
export interface CheckboxGroupProps extends Omit<
  AriaCheckboxGroupProps,
  "children"
> {
  label?: string
  children?: React.ReactNode
  description?: string
  errorMessage?: string | ((validation: ValidationResult) => string)
  classNames?: SlotsToClasses<"label" | "base" | "description"> & {
    error?: SlotsToClasses<FieldErrorSlots>
  }
  size?: CheckboxProps["size"]
}

export function CheckboxGroup({
  description,
  errorMessage,
  classNames,
  size,
  ...props
}: CheckboxGroupProps) {
  const context = {
    size,
  }

  return (
    <Provider values={[[CheckboxGroupStyleContext, context]]}>
      <AriaCheckboxGroup
        data-dd-privacy="mask"
        data-dd-action-name={props.name}
        {...props}
        className={composeRenderProps(
          props.className ?? classNames?.base,
          (className, renderProps) =>
            checkboxGroupStyles({ ...renderProps, size, className }),
        )}
      >
        <Label size={size} className={classNames?.label}>
          {props.label}
        </Label>
        {props.children}
        {description && (
          <Description size={size} className={classNames?.description}>
            {description}
          </Description>
        )}
        <FieldError size={size} classNames={classNames?.error}>
          {errorMessage}
        </FieldError>
      </AriaCheckboxGroup>
    </Provider>
  )
}
