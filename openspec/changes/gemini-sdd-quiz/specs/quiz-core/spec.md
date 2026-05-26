### Requirement: Data Structure Guardrails
The quiz input dataset source JSON file MUST match this explicit structural constraint array:
- `id`: unique integer index.
- `question`: string.
- `choices`: array of exactly 4 strings.
- `correctIndex`: integer ranging exclusively from 0 to 3.

### Requirement: Input Validation Invariants
- **Error Trapping:** If the user enters an out-of-bounds text block or character symbol other than the integers 1, 2, 3, or 4, the application tool SHALL intercept the mistake, log a clean formatting error, and re-prompt for the same question without breaking the execution loop.
- **Formulation Equation Metric:** Score % = (Correct Entries / Total Question Pool Array Length) * 100