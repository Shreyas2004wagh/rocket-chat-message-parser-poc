# Latest Results

Generated on: 2026-03-31T04:22:43.868Z
Node version: v22.16.0

## Correctness

```text
=== AST Correctness Comparison ===
Datasets checked : 4
Messages checked : 23
Mismatches found: 0
Status          : PASS
```

## Benchmark

```text
=== Correctness Summary ===
short      8        messages PASS          
medium     4        messages PASS          
long       3        messages PASS          
malformed  8        messages PASS          

=== Benchmark: SHORT ===
Short Rocket.Chat-style inline messages covering mentions, markdown-like emphasis, URLs, emoji tokens, and mixed inline text.
Inputs: 8  Iterations per input: 10000

Parser        Total ms      Avg us/parse    Ops/sec       Operations    
------------------------------------------------------------------------
handwritten   57.02         0.71            1402913       80000         
chevrotain    232.27        2.90            344432        80000         
peggy         304.39        3.80            262820        80000         

=== Benchmark: MEDIUM ===
Medium-sized support and release messages with mixed inline structures similar to EmbeddedChat and Rocket.Chat issue reports.
Inputs: 4  Iterations per input: 10000

Parser        Total ms      Avg us/parse    Ops/sec       Operations    
------------------------------------------------------------------------
handwritten   54.50         1.36            733915        40000         
chevrotain    380.62        9.52            105092        40000         
peggy         393.76        9.84            101584        40000         

=== Benchmark: LONG ===
Long Rocket.Chat-style updates stressing repeated inline parsing, multiple mentions, URLs, emoji tokens, and nested emphasis.
Inputs: 3  Iterations per input: 10000

Parser        Total ms      Avg us/parse    Ops/sec       Operations    
------------------------------------------------------------------------
handwritten   95.87         3.20            312937        30000         
chevrotain    831.16        27.71           36094         30000         
peggy         962.94        32.10           31155         30000         

=== Benchmark: MALFORMED ===
Malformed inline structures that should gracefully fall back to plain text instead of throwing.
Inputs: 8  Iterations per input: 10000

Parser        Total ms      Avg us/parse    Ops/sec       Operations    
------------------------------------------------------------------------
handwritten   37.75         0.47            2118930       80000         
chevrotain    391.95        4.90            204107        80000         
peggy         459.67        5.75            174038        80000         

=== Overall Totals ===
Parser        Total ms      Avg us/parse    Ops/sec       Operations    
------------------------------------------------------------------------
handwritten   319.87        1.39            719041        230000        
chevrotain    2590.79       11.26           88776         230000        
peggy         2382.00       10.36           96557         230000        

=== Interpretation Hint ===
- Prefer correctness first: a faster parser with AST mismatches is not a useful replacement.
- Compare SHORT vs LONG datasets to see whether parser overhead or scaling dominates.
- MALFORMED results are useful for discussing fault tolerance and fallback behavior.
```

## Bundle Size Snapshot

```text
=== Bundle Size Snapshot ===
Parser        Built file            Raw bytes     Gzip bytes    
----------------------------------------------------------------
handwritten   handwrittenParser.js  3,275         962           
chevrotain    chevrotainParser.js   3,909         980           
peggy         peggyParser.js        3,774         1,386         

Note: this is a built-file snapshot for the isolated parser modules, not a full application bundle measurement.
```
