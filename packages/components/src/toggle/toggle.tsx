"use client"

import type {
  SlotsToClasses,
  ToggleSlots,
  VariantProps,
} from "@opengovsg/oui-theme"
import { composeTailwindRenderProps, toggleStyles } from "@opengovsg/oui-theme"
import { cloneElement, useCallback } from "react"
import { mergeProps } from "react-aria"
import type {
  SwitchProps as AriaSwitchProps,
  SwitchRenderProps,
} from "react-aria-components"
import { Switch as AriaSwitch } from "react-aria-components"

import { mapPropsVariants } from "../system/utils"

export interface ToggleThumbIconProps extends SwitchRenderProps {
  className: string
}

interface _ToggleProps
  extends Omit<AriaSwitchProps, "children">, VariantProps<typeof toggleStyles> {
  classNames?: SlotsToClasses<ToggleSlots>
  /**
   * The icon to be displayed inside the thumb.
   */
  thumbIcon?:
    | React.ReactElement
    | ((props: ToggleThumbIconProps) => React.ReactNode)
  /**
   * Where to place the children label.
   * @defaultValue "end"
   */
  labelPlacement?: "start" | "end"
}

export type ToggleProps = _ToggleProps &
  (
    | {
        children: React.ReactNode
        "aria-label"?: string
      }
    | {
        children?: never
        "aria-label": string
      }
  )

export const Toggle = ({
  children,
  classNames,
  thumbIcon,
  labelPlacement = "end",
  ...originalProps
}: ToggleProps) => {
  const [props, variantProps] = mapPropsVariants(
    originalProps,
    toggleStyles.variantKeys,
  )

  const slots = toggleStyles(variantProps)

  const clonedThumbIcon = useCallback(
    (renderProps: SwitchRenderProps) => {
      const baseProps: Pick<ToggleThumbIconProps, "className"> = {
        className: slots.thumbIcon({ className: classNames?.thumbIcon }),
      }
      return typeof thumbIcon === "function"
        ? thumbIcon(mergeProps(baseProps, renderProps))
        : thumbIcon && cloneElement(thumbIcon, baseProps)
    },
    [classNames?.thumbIcon, slots, thumbIcon],
  )

  const label = children != null && (
    <span className="contents" data-dd-privacy="allow">
      {children}
    </span>
  )

  return (
    <AriaSwitch
      // Datadog RUM: mask the on/off state, keep the label readable.
      data-dd-privacy="mask"
      data-dd-action-name={props.name}
      {...props}
      className={composeTailwindRenderProps(
        props.className ?? classNames?.base,
        slots.base(),
      )}
    >
      {(renderProps) => (
        <>
          {labelPlacement === "start" ? label : null}
          <div className={slots.track({ className: classNames?.track })}>
            <span className={slots.thumb({ className: classNames?.thumb })}>
              {thumbIcon && clonedThumbIcon(renderProps)}
            </span>
          </div>
          {labelPlacement === "end" ? label : null}
        </>
      )}
    </AriaSwitch>
  )
}
