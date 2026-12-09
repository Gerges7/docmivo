# V20 Office layout benchmark

The conversion tools currently extract editable text and approximate spreadsheet grids. They do not reproduce arbitrary PDF layout. The six existing Office reference fixtures remain hard gates.

## Additional diagnostic fixtures

| Fixture | Independent expected result |
|---|---|
| Two columns, column-major stream | Left column top to bottom, then right column |
| Two columns, row-major stream | Same reading order despite interleaved PDF drawing |
| Two columns with heading/footer | Heading, left column, right column, footer |
| Single column, reordered drawing | Top to bottom |
| Two separate spreadsheet tables | Sparse first grid retains C2; second grid uses its own columns |

Each fixture is synthetic, built locally from authored coordinates and markers. The expected output is independent of the order of PDF drawing operations. Tests download the actual Office ZIP archive, validate CRC and XML, and compare the text or cell addresses against the reference. Each reading-order case records exact line count, marker coverage, and marker ordering. Fidelity mismatches remain explicit in the JSON artifact; diagnostics do not certify quality and cannot hide failures of the six required cases.

## Acceptance before enabling any layout heuristic

- Preserve the original stream-order option.
- Never silently discard or duplicate recognized text.
- Do not infer a two-column layout from a table or a heading alone.
- Require an explicit user choice when reading order is ambiguous.
- Compare actual outputs on independent fixtures, including negative controls and mixed-direction text.
- Do not claim visual fidelity or scanned-table recognition.
