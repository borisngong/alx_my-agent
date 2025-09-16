# AI Development Workflow Rules

These rules guide the AI in developing features for this project.

1.  **Input Validation:** Always validate input parameters. For dates, ensure they are valid `Date` objects or parseable date strings. Return `null` or throw an error for invalid inputs.
2.  **Date Object Usage:** Prefer using native JavaScript `Date` objects for calculations to leverage built-in functionality and handle complexities like leap years.
3.  **Absolute Difference:** Calculate the absolute difference in days, ignoring the order of the input dates.
4.  **Ignore Time Component:** Focus solely on the calendar day difference, effectively normalizing dates to the start of the day before calculation.