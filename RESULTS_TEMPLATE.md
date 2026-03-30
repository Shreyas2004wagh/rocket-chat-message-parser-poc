# Result Notes Template

## Environment

- Node version:
- OS:
- Date:
- Commit / project version:

## Correctness Summary

- Handwritten vs Chevrotain AST parity:
- Handwritten vs Peggy AST parity:
- Mismatches found:
- Malformed input behavior notes:

## Benchmark Results

| Dataset | Handwritten total ms | Handwritten ops/sec | Chevrotain total ms | Chevrotain ops/sec | Peggy total ms | Peggy ops/sec | Notes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Short |  |  |  |  |  |  |  |
| Medium |  |  |  |  |  |  |  |
| Long |  |  |  |  |  |  |  |
| Malformed |  |  |  |  |  |  |  |
| Overall |  |  |  |  |  |  |  |

## Maintainability Notes

- Handwritten parser observations:
- Chevrotain observations:
- Peggy observations:
- Which felt easier to extend:
- Which felt easier to debug:

## Fault Tolerance Notes

- Behavior on unmatched formatting:
- Behavior on broken emoji:
- Behavior on broken URLs:
- Any parser-specific warnings or recovery behavior:

## Draft Conclusion

- Did Chevrotain outperform the handwritten parser on this subset?
- Did Peggy outperform either alternative on this subset?
- Did Chevrotain seem easier to maintain on this subset?
- Would I recommend handwritten, Chevrotain, or Peggy for the full Rocket.Chat parser rewrite, and why?
