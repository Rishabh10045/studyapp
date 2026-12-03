/* J33 · A command name reaches a Java handler */
(function () {
  "use strict";
  var H = window.JAVA;
  H.registerLesson({
    "code": "J33",
    "summary": "Turn runtime annotations into validated handlers and explain reflection, Java access rules and interface proxies.",
    "slides": [
      {
        "title": "A command name reaches a Java handler",
        "text": "A framework can discover which methods handle commands by reading annotations. Register them once at startup, then dispatch through a vetted lookup table.",
        "m": "flowchart TD\n  A[\"Routes: annotated methods\"] --> R[\"Inspect public methods\"]:::s0\n  R --> V{\"String method taking one String?\"}:::s1\n  V -->|valid| C[\"Register command → Method\"]:::s2\n  V -->|invalid| E[\"Report invalid signature\"]:::bad\n  C --> H[\"Invoke approved command\"]"
      },
      {
        "title": "Metadata and access",
        "text": "Class describes a loaded type. Field, Constructor and Method describe members. Use APIs that match your intended visibility boundary.",
        "table": [
          [
            "Goal",
            "API and rule"
          ],
          [
            "Inspect public methods",
            "Class.getMethods includes inherited public members"
          ],
          [
            "Inspect declared members",
            "getDeclaredMethods includes non-public declarations on that type"
          ],
          [
            "Check invocation access",
            "Method.canAccess(receiver)"
          ],
          [
            "Invoke",
            "Provide receiver and arguments; unwrap InvocationTargetException to inspect a handler failure"
          ],
          [
            "Deep reflection",
            "trySetAccessible can fail when modules do not open the package; prefer public APIs"
          ]
        ]
      },
      {
        "title": "Runnable lab: register valid commands",
        "text": "Save as DispatchDemo.java. Run java DispatchDemo.java with Java 17+. The intentionally wrong handler is rejected before dispatch.",
        "code": "import java.lang.annotation.ElementType;\nimport java.lang.annotation.Retention;\nimport java.lang.annotation.RetentionPolicy;\nimport java.lang.annotation.Target;\nimport java.lang.reflect.InvocationTargetException;\nimport java.lang.reflect.Method;\nimport java.lang.reflect.Modifier;\nimport java.util.HashMap;\nimport java.util.Map;\n\nclass DispatchDemo {\n    @Retention(RetentionPolicy.RUNTIME)\n    @Target(ElementType.METHOD)\n    public @interface Command { String value(); }\n\n    public static final class Routes {\n        @Command(\"hello\")\n        public String hello(String name) { return \"Hello \" + name; }\n\n        @Command(\"broken\")\n        public int broken() { return 0; }\n    }\n\n    static Map<String, Method> register(Object handler) {\n        Map<String, Method> methods = new HashMap<>();\n        for (Method method : handler.getClass().getMethods()) {\n            Command command = method.getAnnotation(Command.class);\n            if (command == null) continue;\n            if (Modifier.isStatic(method.getModifiers()) || method.isBridge()\n                    || !method.canAccess(handler) || method.getReturnType() != String.class\n                    || method.getParameterCount() != 1\n                    || method.getParameterTypes()[0] != String.class) {\n                System.out.println(\"Skipped \" + method.getName() + \": expected String(String)\");\n                continue;\n            }\n            if (methods.putIfAbsent(command.value(), method) != null) {\n                throw new IllegalArgumentException(\"duplicate command \" + command.value());\n            }\n        }\n        return Map.copyOf(methods);\n    }\n\n    static String invoke(Map<String, Method> methods, Object handler, String command, String arg)\n            throws ReflectiveOperationException {\n        Method method = methods.get(command);\n        if (method == null) throw new IllegalArgumentException(\"unknown command \" + command);\n        try {\n            return (String) method.invoke(handler, arg);\n        } catch (InvocationTargetException ex) {\n            throw new IllegalStateException(\"handler failed: \" + command, ex.getCause());\n        }\n    }\n\n    public static void main(String[] args) throws ReflectiveOperationException {\n        var routes = new Routes();\n        System.out.println(invoke(register(routes), routes, \"hello\", \"Asha\"));\n    }\n}",
        "lang": "java",
        "points": [
          "Expected output: Skipped broken: expected String(String), then Hello Asha.",
          "Register from classes the application trusts. A user-supplied action can select an approved command key; it should not select an arbitrary class or method."
        ]
      },
      {
        "title": "When annotations are visible",
        "text": "Target constrains where an annotation is legal. Retention controls how long the compiler or runtime can observe it. An annotation processor can validate and generate registration code during compilation.",
        "table": [
          [
            "Retention",
            "Where it is observable"
          ],
          [
            "SOURCE",
            "Source and compile-time processing"
          ],
          [
            "CLASS (default)",
            "Class file metadata without standard reflection visibility"
          ],
          [
            "RUNTIME",
            "Class file and runtime reflection"
          ]
        ]
      },
      {
        "title": "Proxy lab: add behavior at an interface",
        "text": "Java’s Proxy creates an object implementing specified interfaces. Calls go to InvocationHandler, which can add behavior and forward to a delegate.",
        "code": "import java.lang.reflect.InvocationTargetException;\nimport java.lang.reflect.Proxy;\n\nclass ProxyDemo {\n    public interface Greeting { String hello(String name); }\n\n    public static void main(String[] args) {\n        Greeting target = name -> \"Hello \" + name;\n        Greeting proxy = (Greeting) Proxy.newProxyInstance(\n                Greeting.class.getClassLoader(), new Class<?>[] {Greeting.class},\n                (self, method, values) -> {\n                    System.out.println(\"calling \" + method.getName());\n                    try {\n                        return method.invoke(target, values);\n                    } catch (InvocationTargetException ex) {\n                        throw ex.getCause();\n                    }\n                });\n        System.out.println(proxy.hello(\"Asha\"));\n    }\n}",
        "lang": "java",
        "points": [
          "Save as ProxyDemo.java and run java ProxyDemo.java. Expected output: calling hello, then Hello Asha.",
          "An interface proxy intercepts calls made through the proxy. Direct calls to the target do not pass through it.",
          "A MethodHandle is another invocation mechanism with typed signatures and lookup access checks. Benchmark before assuming a speed difference."
        ]
      },
      {
        "title": "Changed requirement: detect mistakes at build time",
        "text": "For handlers known at compilation, an annotation processor can generate the registry and reject invalid signatures before deployment. Runtime scanning remains useful for components loaded dynamically.",
        "points": [
          "Runtime lab: remove @Retention(RUNTIME), then observe that no methods register.",
          "Add a second valid method annotated hello and check that registration rejects the duplicate.",
          "For stable application wiring, explicit interfaces and compiler checks may be enough."
        ]
      }
    ],
    "widget": {
      "heading": "Interactive: trace runtime handler registration",
      "caption": "Step through the worked fixture and compare the state after each operation.",
      "render": H.widgets.stepper({
    "steps": [
      {
        "label": "Scan",
        "text": "Runtime annotation metadata identifies two candidates.",
        "state": {
          "Candidates": "hello(String), broken()",
          "Registry": "empty"
        }
      },
      {
        "label": "Validate",
        "text": "Check visibility, argument types, return type and duplicate names.",
        "state": {
          "hello": "accepted",
          "broken": "invalid signature"
        },
        "log": [
          "Skipped broken: expected String(String)"
        ]
      },
      {
        "label": "Dispatch",
        "text": "Lookup finds the cached approved Method and invokes it.",
        "state": {
          "Command": "hello",
          "Input": "Asha"
        },
        "log": [
          "Hello Asha"
        ]
      }
    ]
  })
    },
    "examples": [
      [
        "HTTP routing",
        "A framework registers handlers from annotation metadata at startup."
      ],
      [
        "Validation",
        "An annotation processor can report unsupported parameter combinations before the app runs."
      ],
      [
        "Tracing",
        "An interface proxy can time a call while leaving business code in the delegate."
      ]
    ],
    "pitfalls": [
      "Skipping signature validation until a command runs.",
      "Calling setAccessible as a workaround for a private integration contract.",
      "Passing user-supplied class and method names to reflection."
    ],
    "quiz": [
      [
        "Why would getAnnotation return null for an annotation visible in source?",
        [
          "The method returned void",
          "Its retention is CLASS rather than RUNTIME",
          "The annotation value is a String"
        ],
        1,
        "Runtime reflection requires RUNTIME retention."
      ],
      [
        "A method throws while invoked through Method.invoke. What wraps its exception?",
        [
          "InvocationTargetException",
          "IllegalAccessError",
          "ClassNotFoundException"
        ],
        0,
        "Inspect getCause() to distinguish handler failure from reflection access errors."
      ],
      [
        "Which calls reach this Java interface proxy?",
        [
          "Every method call in the JVM",
          "Only calls to private methods",
          "Calls made through the proxy object"
        ],
        2,
        "A direct call to the delegate bypasses interception."
      ],
      [
        "Which check can move from startup to compilation for static handlers?",
        [
          "Whether a downstream service is healthy",
          "Whether an annotated method has the required signature",
          "Whether a receiver returned a greeting"
        ],
        1,
        "An annotation processor can validate declared method signatures."
      ]
    ],
    "cheatsheet": {
      "table": [
        [
          "Need",
          "Start with"
        ],
        [
          "Static contract",
          "Interface and direct Java call"
        ],
        [
          "Runtime discovery",
          "RUNTIME annotation + validated registry"
        ],
        [
          "Build-time validation",
          "Annotation processor"
        ],
        [
          "Interface interception",
          "Proxy + InvocationHandler"
        ]
      ]
    },
    "practice": [
      {
        "level": "Easy",
        "q": "Explain why Class.getDeclaredMethods() can find a method you still cannot invoke.",
        "a": [
          "Discovery and invocation access are separate. Declared methods can be private or package-private. Module openness and access rules constrain deep reflection."
        ]
      },
      {
        "level": "Medium",
        "q": "Run the registry lab with a duplicate hello handler. What fails and when?",
        "a": [
          "Add a second public String method taking one String with @Command(\"hello\"). register fails during startup. Test that no requests are dispatched through a partially built registry."
        ]
      },
      {
        "level": "Hard",
        "q": "A project scans annotations on every request. How would you redesign it?",
        "a": [
          "Discover eligible methods once at startup, validate signatures, and keep an immutable registry.",
          "For statically known handlers, consider annotation processing and generated direct calls. Profile invocation paths before replacing Method with MethodHandle."
        ]
      }
    ],
    "recap": [
      "Retention determines runtime visibility.",
      "Validate and cache reflective access at startup.",
      "Respect module and member access boundaries.",
      "Place proxy behavior on the actual invocation path."
    ]
  });
})();
