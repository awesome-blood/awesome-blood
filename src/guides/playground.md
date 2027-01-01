---
title: "Blood Playground | Run Blood code in your browser"
heading: "Blood playground"
description: "Edit a Blood program and run it in your browser. The compiler runs locally in WebAssembly, with no installation or account required."
resources: ["The Blood Book","Bloodletter","Blood by Example"]
---

## Run the program online

Choose **Run** or press **Ctrl + Enter** (**⌘ + Enter** on a Mac). The first run loads the compiler. Change `"Blood"` to your name and run it again to see the greeting change.

Choose **Reset** to restore the current example. Switching examples also replaces the editor contents. Copy any changes you want to keep before leaving the page. To print a message directly, try [Hello world](../cheatsheet/#hello-world).

## How the score works

Select **Score bonus** and run it. Each hit earns two points. Reaching five hits adds ten bonus points once. At four hits the result is 8. At five it is 20. At six it is 22.

1. Change `points(5)` to `points(4)`. Predict the result before pressing Run.
2. Restore the original input and change `>=` to `>`. The fifth hit now earns 10 points because the bonus arrives a hit later.
3. Restore `>=` and make the bonus 15. Five hits should give you 25 points.

The [WebAssembly guide](../webassembly/) shows how to export this function and connect it to a slider. The [cheatsheet](../cheatsheet/) covers the syntax behind the examples.

## What runs here?

The editor uses [run-blood](https://github.com/jakiestfu/run-blood) to compile Blood 0.0.30 to WebAssembly in your browser. Write a single file with a namespace and a public `main` function. Return a string or a number, or use `std.sys.Stdio.write_out` as in **Score bonus**.

The first run downloads about 44 MiB for Blood and LLVM. Your browser can reuse compiled programs when you run the same code again. Only run code you trust. This editor runs command-line programs in a worker without access to the DOM, network or local files.

The editor accepts up to 64 KiB of UTF-8 source and 256 KiB of output. Execution has a 12-second limit. The editor allows 90 seconds in total, including downloads and compilation. Choose **Stop** to cancel or **Reset** to restore the example.

For larger projects, [install Blood](../written-in-blood/official-resources/) and open your project [in VS Code](../vscode/). If a program fails to compile, try searching the [compiler error guide](../compiler-errors/).

[Compiler license](./LICENSE) · [Third-party notices](./THIRD-PARTY-NOTICES.md) · [Unicode license](./UNICODE-LICENSE.txt)
