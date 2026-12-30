"use client"

import { tagFieldStyles } from "@opengovsg/oui-theme"
import { ChevronDown } from "lucide-react"
import { composeRenderProps } from "react-aria-components"

import { Description, FieldError, FieldGroup, Label } from "../field"
import { Input } from "../input"
import { Popover } from "../popover"
import { TagFieldItem } from "./tag-field-item"
import { TagFieldList } from "./tag-field-list"
import { TagFieldRoot } from "./tag-field-root"
import { TagFieldTagList } from "./tag-field-tag-list"
import { TagFieldTrigger } from "./tag-field-trigger"
import type { TagFieldProps } from "./types"

export function TagField<T extends object>({
  classNames,
  children,
  ...props
}: TagFieldProps<T>) {
  const styles = tagFieldStyles(props)

  // Datadog RUM: tags and options are user data. There is no `name` prop, so
  // pass `data-dd-action-name` to name clicks. Tag the portalled popover too.
  const ddProps = {
    "data-dd-privacy": props["data-dd-privacy"] ?? "mask",
    "data-dd-action-name": props["data-dd-action-name"],
  }

  return (
    <TagFieldRoot {...props}>
      <div
        {...ddProps}
        className={styles.root({ className: classNames?.root })}
      >
        <Label
          size={props.size}
          className={styles.label({ className: classNames?.label })}
        >
          {props.label}
        </Label>
        <FieldGroup
          className={composeRenderProps(
            classNames?.group,
            (className, renderProps) =>
              styles.group({ className, ...renderProps }),
          )}
        >
          <div className="flex flex-1 flex-row flex-wrap gap-1">
            <TagFieldTagList
              classNames={{
                tag: styles.tag({ className: classNames?.tag }),
                tagText: styles.tagText({ className: classNames?.tagText }),
                tagIcon: styles.tagIcon({ className: classNames?.tagIcon }),
              }}
            />
            <Input
              variant="unstyled"
              size={props.size}
              className={composeRenderProps(
                classNames?.field,
                (className, renderProps) =>
                  styles.field({ className, ...renderProps }),
              )}
            />
          </div>
          <TagFieldTrigger
            className={styles.trigger({ className: classNames?.trigger })}
          >
            <ChevronDown />
          </TagFieldTrigger>
        </FieldGroup>
        {props.description && (
          <Description
            size={props.size}
            className={styles.description({
              className: classNames?.description,
            })}
          >
            {props.description}
          </Description>
        )}
        <FieldError
          size={props.size}
          className={styles.error({
            className: classNames?.error,
          })}
        >
          {props.errorMessage}
        </FieldError>
      </div>
      <Popover
        {...ddProps}
        className={styles.popover({ className: classNames?.popover })}
      >
        <TagFieldList<T>
          className={styles.list({ className: classNames?.list })}
          itemClassNames={props.itemClassNames}
        >
          {({ key, itemProps, ...props }) =>
            children ? (
              children({ key, itemProps, ...props })
            ) : (
              <TagFieldItem {...props} {...itemProps} key={key} />
            )
          }
        </TagFieldList>
      </Popover>
    </TagFieldRoot>
  )
}
