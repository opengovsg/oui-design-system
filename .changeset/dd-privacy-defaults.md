---
"@opengovsg/oui": minor
---

Add Datadog RUM privacy defaults. Form fields (`TextField`, `TextAreaField`, `NumberField`, `SearchField`, `PhoneNumberField`, `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `Select`, `ComboBox`, `TagField`, `Calendar`, `RangeCalendar`, file rows in `FileDropzone`) are now masked in session replay, including their portalled dropdowns, and name click actions after their `name` prop. `Checkbox`, `CheckboxGroup`, `RadioGroup` and `Toggle` mask the control but keep the option label readable. `Label`, `Description`, `FieldError`, `GovtBanner` and `Pagination` are allowed, so they stay readable in apps whose replay default is `mask`; pass `data-dd-privacy="mask"` to override. Clear, remove, close and calendar navigation buttons get fixed action names. See the "Datadog RUM privacy" guide.
