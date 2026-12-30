"use client"

import { CalendarDate } from "@internationalized/date"
import { useContext } from "react"
import { useLocalizedStringFormatter } from "react-aria"
import { Group } from "react-aria-components"

import { Select, SelectItem } from "../select"
import { AgnosticCalendarStateContext } from "./agnostic-calendar-state-context"
import { useCalendarStyleContext } from "./calendar-style-context"
import { i18nStrings } from "./i18n"
import { useCalendarSelectors } from "./use-calendar-selectors"

export const CalendarMonthDaySelector = () => {
  const { slots, size, classNames } = useCalendarStyleContext()
  const state = useContext(AgnosticCalendarStateContext)!

  const { months, years, datePartOrder } = useCalendarSelectors(state)

  const stringFormatter = useLocalizedStringFormatter(i18nStrings)

  return (
    <Group className={slots.selectors({ className: classNames?.selectors })}>
      {datePartOrder.map((part) => {
        if (part === "month") {
          return (
            <Select
              isDisabled={state.isDisabled}
              key={part}
              size={size}
              items={months}
              variant="clear"
              classNames={{
                trigger: slots.monthSelector({
                  className: classNames?.monthSelector,
                }),
                list: slots.monthList({ className: classNames?.monthList }),
                selectedText: slots.selectorText({
                  className: classNames?.selectorText,
                }),
                popover: "min-w-[12ch]",
              }}
              selectedKey={state.visibleRange.start.month}
              aria-label={stringFormatter.format("Select month")}
              data-dd-action-name="Calendar month"
              onSelectionChange={(month) => {
                state.setFocusedDate(
                  new CalendarDate(state.focusedDate.year, Number(month), 1),
                )
              }}
            >
              {(month) => <SelectItem>{month.textValue}</SelectItem>}
            </Select>
          )
        }
        return (
          <Select
            isDisabled={state.isDisabled}
            size={size}
            key={part}
            variant="clear"
            items={years}
            classNames={{
              trigger: slots.yearSelector({
                className: classNames?.yearSelector,
              }),
              list: slots.yearList({ className: classNames?.yearList }),
              selectedText: slots.selectorText({
                className: classNames?.selectorText,
              }),
              popover: "min-w-[8ch]",
            }}
            selectedKey={state.visibleRange.start.year}
            aria-label={stringFormatter.format("Select year")}
            data-dd-action-name="Calendar year"
            onSelectionChange={(year) => {
              state.setFocusedDate(
                new CalendarDate(
                  Number(year),
                  state.focusedDate.month,
                  state.focusedDate.day,
                ),
              )
            }}
          >
            {(year) => <SelectItem>{year.textValue}</SelectItem>}
          </Select>
        )
      })}
    </Group>
  )
}
