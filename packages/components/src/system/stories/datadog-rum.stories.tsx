import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"

import { Calendar } from "../../calendar"
import { Checkbox } from "../../checkbox"
import { ComboBox, ComboBoxItem } from "../../combo-box"
import { GovtBanner } from "../../govt-banner"
import { Pagination } from "../../pagination"
import { Radio, RadioGroup } from "../../radio-group"
import { Select, SelectItem } from "../../select"
import { TagField } from "../../tag-field"
import { TextField } from "../../text-field"
import { Toggle } from "../../toggle"

const items = [{ id: "a", textValue: "Alpha" }]

/** Regression check that the Datadog RUM defaults reach the DOM. */
export default {
  title: "Internal/Datadog RUM defaults",
  tags: ["!dev", "!autodocs"],
} as Meta

const q = (selector: string) => document.querySelectorAll(selector)

export const Defaults: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-4">
      <GovtBanner />
      <TextField
        name="email"
        label="Email"
        description="Work email"
        isInvalid
        errorMessage="Required"
      />
      <TextField name="override" label="Override" data-dd-privacy="allow" />
      <Checkbox name="consent">I agree</Checkbox>
      <RadioGroup name="colour" label="Colour">
        <Radio value="red">Red</Radio>
      </RadioGroup>
      <Toggle name="notify">Notify me</Toggle>
      <Select name="agency" label="Agency" items={items}>
        {(item) => <SelectItem>{item.textValue}</SelectItem>}
      </Select>
      <ComboBox name="person" label="Person" defaultItems={items}>
        {(item) => <ComboBoxItem>{item.textValue}</ComboBoxItem>}
      </ComboBox>
      <TagField label="Tags" data-dd-action-name="tags" defaultItems={items} />
      <Calendar aria-label="Date" />
      <Pagination total={5} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    // Field roots mask and are named; their chrome stays readable.
    const email = q('[data-dd-action-name="email"]')
    await expect(email).toHaveLength(1)
    await expect(email[0]).toHaveAttribute("data-dd-privacy", "mask")
    await expect(canvas.getByText("Email")).toHaveAttribute(
      "data-dd-privacy",
      "allow",
    )
    await expect(canvas.getByText("Work email")).toHaveAttribute(
      "data-dd-privacy",
      "allow",
    )
    await expect(
      canvas.getByText("Required").closest("[data-dd-privacy]"),
    ).toHaveAttribute("data-dd-privacy", "allow")

    // Callers override the default.
    await expect(q('[data-dd-action-name="override"]')[0]).toHaveAttribute(
      "data-dd-privacy",
      "allow",
    )

    // Option controls mask the state but keep the option copy readable.
    for (const [name, text] of [
      ["consent", "I agree"],
      ["colour", "Red"],
      ["notify", "Notify me"],
    ]) {
      const root = q(`[data-dd-action-name="${name}"]`)[0]
      await expect(root).toHaveAttribute("data-dd-privacy", "mask")
      await expect(
        canvas.getByText(text).closest("[data-dd-privacy]"),
      ).toHaveAttribute("data-dd-privacy", "allow")
    }

    // Portalled menus are tagged like their field.
    await userEvent.type(canvas.getByRole("combobox", { name: "Person" }), "A")
    await within(document.body).findByRole("option", { name: "Alpha" })
    await expect(
      q('[data-dd-privacy="mask"][data-dd-action-name="person"]'),
    ).toHaveLength(2)
    await userEvent.keyboard("{Escape}")
    await userEvent.click(canvas.getByRole("button", { name: /agency/i }))
    await within(document.body).findByRole("option", { name: "Alpha" })
    await expect(
      q('[data-dd-privacy="mask"][data-dd-action-name="agency"]'),
    ).toHaveLength(2)

    await expect(q('[data-dd-action-name="tags"]')[0]).toHaveAttribute(
      "data-dd-privacy",
      "mask",
    )
    await expect(q('[data-dd-action-name="Calendar"]')[0]).toHaveAttribute(
      "data-dd-privacy",
      "mask",
    )
    await expect(q('[data-dd-action-name="Calendar next month"]')).toHaveLength(
      1,
    )
    await expect(q('[role="navigation"]')[0]).toHaveAttribute(
      "data-dd-privacy",
      "allow",
    )
    await expect(q('[role="banner"]')[0]).toHaveAttribute(
      "data-dd-privacy",
      "allow",
    )
  },
}
