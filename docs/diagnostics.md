# Diagnostics register

Every `DIAG(<id>)` marker in the code belongs to one row below. A family of diagnostic code is kept on purpose, for the reason given, and is deleted whole when its removal condition is met: the marker, the code it guards, the setting that switches it on, and whatever reads its output.

A marker with no row, and a row with no marker, are both mistakes. Run `git grep "DIAG("` before a demo.

| id | what it traces | where | removal condition |
|---|---|---|---|
