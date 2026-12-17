"use client"

import type {
  FieldErrorSlots,
  RadioGroupVariantProps,
  RadioSlots,
  SlotsToClasses,
  VariantProps,
} from "@opengovsg/oui-theme"
import { radioGroupStyles, radioStyles } from "@opengovsg/oui-theme"
import type {
  RadioGroupProps as AriaRadioGroupProps,
  RadioProps as AriaRadioProps,
  ValidationResult,
} from "react-aria-components"
import {
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  composeRenderProps,
  Provider,
} from "react-aria-components"

import { Description, FieldError, Label } from "../field"
import { renderChildren } from "../system/react-utils/children"
import { mapPropsVariants } from "../system/utils"
import {
  RadioGroupVariantContext,
  useRadioGroupVariantContext,
} from "./radio-group-variant-context"

export interface RadioProps
  extends AriaRadioProps, VariantProps<typeof radioStyles> {
  classNames?: SlotsToClasses<RadioSlots>
  description?: string
}

export const Radio = ({
  classNames,
  className,
  children,
  description,
  ...originalProps
}: RadioProps) => {
  const [props, variants] = mapPropsVariants(
    originalProps,
    radioStyles.variantKeys,
  )

  const groupContext = useRadioGroupVariantContext()

  const styles = radioStyles({ size: groupContext?.size, ...variants })

  return (
    <AriaRadio
      {...props}
      isDisabled={variants.isDisabled}
      className={composeRenderProps(
        className ?? classNames?.base,
        (className, renderProps) => styles.base({ ...renderProps, className }),
      )}
    >
      {(renderProps) => {
        return (
          <>
            <span
              className={styles.circle({
                ...renderProps,
                className: classNames?.circle,
              })}
            >
              <span
                className={styles.icon({
                  ...renderProps,
                  className: classNames?.icon,
                })}
              />
            </span>
            {/* Datadog RUM: option copy is usually a fixed list, so keep it
                readable. The group masks the selection. */}
            <span
              data-dd-privacy="allow"
              className={styles.label({ className: classNames?.label })}
            >
              {renderChildren(renderProps, children)}
            </span>
            {description && (
              <Description
                size={groupContext?.size}
                className={styles.description({
                  className: classNames?.description,
                })}
              >
                {description}
              </Description>
            )}
          </>
        )
      }}
    </AriaRadio>
  )
}

export interface RadioGroupProps
  extends Omit<AriaRadioGroupProps, "children">, RadioGroupVariantProps {
  /**
   * Label for the radio group
   */
  label?: string

  /**
   * Radio components
   */
  children?: React.ReactNode

  /**
   * Description text for the radio group
   */
  description?: string

  /**
   * Error message - can be string or function for validation
   */
  errorMessage?: string | ((validation: ValidationResult) => string)

  /**
   * Optional classNames for different parts of the group
   */
  classNames?: SlotsToClasses<"label" | "base" | "description"> & {
    error?: SlotsToClasses<FieldErrorSlots>
  }

  /**
   * Size of all Radio children
   * Will be propagated via context
   */
  size?: RadioProps["size"]
}

export const RadioGroup = ({
  label,
  description,
  errorMessage,
  classNames,
  size,
  ...props
}: RadioGroupProps) => {
  const context = { size }

  return (
    <Provider values={[[RadioGroupVariantContext, context]]}>
      <AriaRadioGroup
        // Datadog RUM: mask the selection and name clicks after the field.
        data-dd-privacy="mask"
        data-dd-action-name={props.name}
        {...props}
        className={composeRenderProps(
          props.className ?? classNames?.base,
          (className, renderProps) =>
            radioGroupStyles({ ...renderProps, size, className }),
        )}
      >
        {label && (
          <Label size={size} className={classNames?.label}>
            {label}
          </Label>
        )}

        {props.children}
        {description && (
          <Description size={size} className={classNames?.description}>
            {description}
          </Description>
        )}
        <FieldError size={size} classNames={classNames?.error}>
          {errorMessage}
        </FieldError>
      </AriaRadioGroup>
    </Provider>
  )
}
