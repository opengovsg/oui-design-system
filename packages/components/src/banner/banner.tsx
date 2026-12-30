"use client"

import type {
  BannerSlots,
  SlotsToClasses,
  VariantProps,
} from "@opengovsg/oui-theme"
import { bannerStyles } from "@opengovsg/oui-theme"
import { AlertCircleIcon, InfoIcon, XIcon } from "lucide-react"
import type { ReactNode } from "react"
import { useMemo, useRef } from "react"
import type { AriaDisclosureProps } from "react-aria"
import { useDisclosure, useLocalizedStringFormatter } from "react-aria"
import { useDisclosureState } from "react-stately"

import { Button } from "../button"
import { i18nStrings } from "./i18n"

interface BannerProps
  extends VariantProps<typeof bannerStyles>, AriaDisclosureProps {
  /**
   * The banner start content. Will default to the relevant icons based on the `variant` prop.
   */
  startContent?: React.ReactNode | null
  children: ReactNode
  /**
   * If provided, the dismiss button will be rendered.
   */
  isDismissable?: boolean
  className?: string
  classNames?: SlotsToClasses<BannerSlots>
}

export const Banner = ({
  variant = "info",
  size,
  children,
  isDismissable,
  startContent: startContentProp,
  className,
  classNames,
  defaultExpanded = true,
  ...disclosureProps
}: BannerProps) => {
  const stringFormatter = useLocalizedStringFormatter(i18nStrings)

  const styles = bannerStyles({ variant, size })

  const startContent = useMemo(() => {
    if (startContentProp) {
      return startContentProp
    }

    if (startContentProp === null) {
      return null
    }

    switch (variant) {
      case "info":
        return (
          <InfoIcon className={styles.icon({ className: classNames?.icon })} />
        )
      case "warning":
      case "error":
        return (
          <AlertCircleIcon
            className={styles.icon({ className: classNames?.icon })}
          />
        )
    }
  }, [classNames?.icon, startContentProp, styles, variant])

  const bannerRef = useRef<HTMLDivElement>(null)
  const state = useDisclosureState({
    defaultExpanded,
    isExpanded: disclosureProps.isExpanded,
    onExpandedChange: disclosureProps.onExpandedChange,
  })
  const { buttonProps, panelProps: bannerProps } = useDisclosure(
    disclosureProps,
    state,
    bannerRef,
  )

  if (!state.isExpanded) {
    return null
  }

  return (
    <div
      className={styles.base({ className: className ?? classNames?.base })}
      ref={bannerRef}
      {...(isDismissable ? bannerProps : {})}
    >
      <div className={styles.content({ className: classNames?.content })}>
        {startContent && (
          <div
            className={styles.startContentWrapper({
              className: classNames?.startContentWrapper,
            })}
          >
            {startContent}
          </div>
        )}
        <div
          className={styles.childrenWrapper({
            className: classNames?.childrenWrapper,
          })}
        >
          {children}
        </div>
      </div>
      {isDismissable && (
        <Button
          size="xs"
          variant="clear"
          color="neutral"
          isIconOnly
          aria-label={stringFormatter.format("Close banner")}
          data-dd-action-name="Close banner"
          className={styles.dismissButton({
            className: classNames?.dismissButton,
          })}
          {...buttonProps}
        >
          <XIcon />
        </Button>
      )}
    </div>
  )
}
