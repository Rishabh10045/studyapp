/* J32 · Publish a finished report */
(function () {
  "use strict";
  var H = window.JAVA;
  H.registerLesson({
    "code": "J32",
    "summary": "Copy reports with bounded memory, publish completed files atomically, and choose among streams, channels and selectors.",
    "slides": [
      {
        "title": "Publish a finished report",
        "text": "A report reader should see a complete file or no file. Copy bytes to a temporary sibling, close it, and publish the finished file by renaming it.",
        "m": "flowchart TD\n  S[\"Source report\"] -->|read bounded chunks| T[\"Temporary sibling · report.part\"]:::s1\n  T -->|close stream| M[\"Atomic rename\"]:::s2\n  M --> D[\"Readers see published report\"]:::s0"
      },
      {
        "title": "Bytes, characters and paths",
        "text": "Use byte streams for an exact copy. Use a reader and an explicit charset when interpreting text. Path describes a location. Files opens, inspects and manipulates that location.",
        "table": [
          [
            "Requirement",
            "API"
          ],
          [
            "Copy arbitrary bytes",
            "Files.copy or InputStream / OutputStream"
          ],
          [
            "Read UTF-8 lines",
            "Files.newBufferedReader(path, StandardCharsets.UTF_8)"
          ],
          [
            "Build a child path",
            "base.resolve(\"report.csv\")"
          ],
          [
            "List a tree lazily",
            "Files.walk in try-with-resources"
          ],
          [
            "Watch a directory",
            "Register it with WatchService and rescan after OVERFLOW"
          ]
        ]
      },
      {
        "title": "Runnable lab: copy and publish",
        "text": "Save as CopyReport.java. Run java CopyReport.java input.csv ready.csv in a directory with an existing writable parent and a fresh destination. Use one writer per destination in this lab.",
        "code": "import java.io.BufferedInputStream;\nimport java.io.BufferedOutputStream;\nimport java.io.IOException;\nimport java.nio.file.AtomicMoveNotSupportedException;\nimport java.nio.file.Files;\nimport java.nio.file.Path;\nimport java.nio.file.StandardCopyOption;\n\nclass CopyReport {\n    static void publish(Path source, Path destination) throws IOException {\n        destination = destination.toAbsolutePath();\n        if (Files.exists(destination)) {\n            throw new IOException(\"Use a fresh destination: \" + destination);\n        }\n        Path staged = Files.createTempFile(destination.getParent(), \"report-\", \".part\");\n        try {\n            try (var in = new BufferedInputStream(Files.newInputStream(source));\n                 var out = new BufferedOutputStream(Files.newOutputStream(staged))) {\n                in.transferTo(out);\n            }\n            try {\n                Files.move(staged, destination, StandardCopyOption.ATOMIC_MOVE);\n            } catch (AtomicMoveNotSupportedException ex) {\n                throw new IOException(\"Cannot guarantee atomic publication\", ex);\n            }\n        } finally {\n            Files.deleteIfExists(staged);\n        }\n    }\n\n    public static void main(String[] args) throws IOException {\n        Path source = Path.of(args[0]);\n        Path destination = Path.of(args[1]);\n        publish(source, destination);\n        System.out.println(\"same bytes: \" + (Files.mismatch(source, destination) == -1));\n    }\n}",
        "lang": "java",
        "points": [
          "Create input.csv with two lines: city,total and Delhi,7. Expected: same bytes: true.",
          "Run with a missing source. The destination stays absent and the temporary file is removed.",
          "Use Files.copy for a simple copy. Staging is needed when readers must see only complete output. ATOMIC_MOVE requires provider support; this program fails safely if it is unavailable. An explicitly relaxed policy can use a normal move, with a weaker failure guarantee."
        ]
      },
      {
        "title": "Choose how to read larger inputs",
        "text": "Buffers reuse a small chunk. A FileChannel can seek and transfer ranges. A memory-mapped file lets the OS page portions in as needed, with mapping and lifetime constraints.",
        "m": "flowchart TD\n  F[\"Large file\"] --> B[\"Buffered stream<br/>sequential bytes\"]:::s0\n  F --> C[\"FileChannel + ByteBuffer<br/>seek, read, transfer\"]:::s1\n  F --> M[\"Mapped buffer<br/>OS-managed pages\"]:::s2",
        "points": [
          "For a manual ByteBuffer loop, flip before consuming and clear or compact before the next read.",
          "File I/O through a FileChannel can block. A Selector tracks readiness for selectable channels such as non-blocking sockets. A readiness notification is not a full-message guarantee."
        ]
      },
      {
        "title": "Failure boundaries",
        "text": "An atomic rename makes the namespace change visible as a unit. A crash-durability promise requires more than closing a stream and renaming it.",
        "table": [
          [
            "Failure",
            "Decision"
          ],
          [
            "Input unreadable",
            "Remove staging file and surface the error"
          ],
          [
            "Atomic move unavailable",
            "Fail the publish or choose a weaker documented policy"
          ],
          [
            "Concurrent producers",
            "Allocate unique destinations or coordinate writes; exists() alone cannot arbitrate"
          ],
          [
            "Machine crashes",
            "Establish filesystem flush and recovery requirements separately"
          ]
        ]
      },
      {
        "title": "Changed requirement: validate records",
        "text": "Now the consumer wants a validation log for a deliberately restricted format: one unquoted name and one nonnegative integer per UTF-8 line. Use a real CSV parser for quoted fields, escaped delimiters or multiline records.",
        "points": [
          "Fixture: Delhi,7 then Pune,nope then Mumbai,0. Expected: accepted Delhi, bad line 2, accepted Mumbai.",
          "Use one record at a time and keep its line number. A single input line can still be large; production ingestion needs record-length bounds."
        ]
      }
    ],
    "widget": {
      "heading": "Interactive: follow the report from staging to publication",
      "caption": "Step through the worked fixture and compare the state after each operation.",
      "render": H.widgets.stepper({
    "steps": [
      {
        "label": "Start",
        "text": "The final filename is absent.",
        "state": {
          "Source": "city,total / Delhi,7",
          "Temporary file": "absent",
          "Destination": "absent"
        }
      },
      {
        "label": "Write",
        "text": "Bytes are copied to the temporary sibling.",
        "state": {
          "Temporary file": "report.part contains both rows",
          "Destination": "absent"
        }
      },
      {
        "label": "Publish",
        "text": "Close the writer, then rename the completed staging file.",
        "state": {
          "Temporary file": "absent",
          "Destination": "ready.csv contains both rows"
        },
        "log": [
          "same bytes: true"
        ]
      },
      {
        "label": "Failure case",
        "text": "If the source cannot open, remove staging and report the failure.",
        "state": {
          "Temporary file": "cleaned up",
          "Destination": "absent"
        }
      }
    ]
  })
    },
    "examples": [
      [
        "Exports",
        "Publish an immutable report version after streaming it to completion."
      ],
      [
        "Configuration",
        "Read small text configuration with an explicit charset and report parse failures."
      ],
      [
        "Network servers",
        "Use non-blocking socket channels when one event loop needs to watch many sockets."
      ]
    ],
    "pitfalls": [
      "Decoding a binary file as text.",
      "Opening a Files.walk stream without closing it.",
      "Assuming readiness means a whole message is available."
    ],
    "quiz": [
      [
        "A copy must preserve bytes exactly. Which API boundary fits?",
        [
          "Reader with the platform default charset",
          "Buffered byte stream",
          "String split followed by writeString"
        ],
        1,
        "A byte stream preserves the original encoding and line endings."
      ],
      [
        "Where should the temporary file be staged before publication?",
        [
          "In the system temp folder on any drive",
          "Inside the source directory on a different mounted volume",
          "Beside the destination"
        ],
        2,
        "A sibling improves the chance that the provider can perform a single atomic move."
      ],
      [
        "What can a Selector tell you about a readable socket?",
        [
          "An attempt to read can make progress, reach EOF or report an error",
          "A complete application message is buffered",
          "The kernel has closed the channel"
        ],
        0,
        "Readiness is a signal to attempt I/O; framing belongs to your protocol."
      ],
      [
        "The atomic move is unsupported and readers require all-or-nothing visibility. What should happen?",
        [
          "Publish directly to the final path",
          "Reject the publish and clean up staging",
          "Disable validation and retry"
        ],
        1,
        "Fail safely or negotiate a new guarantee before using a weaker path."
      ]
    ],
    "cheatsheet": {
      "table": [
        [
          "Need",
          "Start with"
        ],
        [
          "Exact bytes",
          "File or byte stream"
        ],
        [
          "Text",
          "Reader + Charset"
        ],
        [
          "Random-access file",
          "FileChannel"
        ],
        [
          "Many non-blocking sockets",
          "Selector, framing and bounded buffers"
        ]
      ]
    },
    "practice": [
      {
        "level": "Easy",
        "q": "Which I/O API fits a UTF-8 import and which fits an exact archive copy?",
        "a": [
          "Use a reader with explicit UTF-8 for the import. A buffered byte stream or Files.copy preserves archive bytes.",
          "For a very large file, avoid readAllBytes or readAllLines."
        ]
      },
      {
        "level": "Medium",
        "q": "Validate the restricted two-field fixture and continue after a bad integer. Verify the three output lines.",
        "a": [
          "Save as CheckRows.java and run java CheckRows.java rows.csv. Fixture rows are Delhi,7; Pune,nope; Mumbai,0 (one per line).",
          "Expected outputs: accepted Delhi, bad line 2, accepted Mumbai. Add a row with an empty name and check that its line number is reported."
        ],
        "code": "import java.nio.charset.StandardCharsets;\nimport java.nio.file.Files;\nimport java.nio.file.Path;\n\nclass CheckRows {\n    public static void main(String[] args) throws Exception {\n        try (var input = Files.newBufferedReader(Path.of(args[0]), StandardCharsets.UTF_8)) {\n            int lineNumber = 0;\n            for (String line; (line = input.readLine()) != null; ) {\n                lineNumber++;\n                String[] fields = line.split(\",\", -1);\n                if (fields.length != 2 || fields[0].isBlank()) {\n                    System.out.println(\"bad line \" + lineNumber);\n                    continue;\n                }\n                try {\n                    if (Integer.parseInt(fields[1]) < 0) throw new NumberFormatException();\n                    System.out.println(\"accepted \" + fields[0]);\n                } catch (NumberFormatException ex) {\n                    System.out.println(\"bad line \" + lineNumber);\n                }\n            }\n        }\n    }\n}"
      },
      {
        "level": "Hard",
        "q": "Two jobs publish the same report. How would you prevent a stale job replacing a newer one?",
        "a": [
          "Use immutable per-generation paths and an owner-controlled pointer or version check. Decide whether to reject obsolete generations.",
          "The classroom exists check is for a single writer. A stronger multi-writer rule needs coordination from the filesystem, database or job scheduler."
        ]
      }
    ],
    "recap": [
      "Choose bytes for copy and a charset for text.",
      "Close resources with try-with-resources.",
      "Stage before publishing and state rename and crash guarantees.",
      "Choose channels and selectors for the access pattern."
    ]
  });
})();
