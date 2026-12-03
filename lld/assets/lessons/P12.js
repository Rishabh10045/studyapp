(function () {
  "use strict";
  window.LLD.registerLesson({
  "code": "P12",
  "summary": "Dispatch hall calls to two elevators with an explicit movement and door state.",
  "slides": [
    {
      "title": "Elevator System",
      "text": "Dispatch hall calls to two elevators with an explicit movement and door state.",
      "points": [
        "The worked version handles outside hall calls. Carrying passengers to another floor is a follow-up.",
        "A single dispatcher processes requests in FIFO order. The nearest idle car takes the head call, with a stable ID tie-break.",
        "Each tick moves at most one floor. Doors open only on arrival and close on the following tick."
      ],
      "m": "stateDiagram-v2\n    [*] --> Idle\n    Idle --> Moving: Assigned target on another floor\n    Idle --> DoorOpen: Assigned current floor\n    Moving --> Moving: Advance one floor\n    Moving --> DoorOpen: Reach target\n    DoorOpen --> Idle: Close door on next tick"
    },
    {
      "title": "Model and invariants",
      "text": "The dispatcher assigns calls. Each car owns its floor, target and door state. New work can be assigned only when a car is idle and its door is closed. The model's FIFO queue gives older calls priority when a car becomes idle."
    },
    {
      "title": "Executable Java example",
      "text": "Save this as `Case12.java` and run `java Case12.java` on Java 17 or later. The checks run without enabling Java assertions.",
      "code": "import java.util.*;\n\npublic class Case12 {\n    enum State { IDLE, MOVING, DOOR_OPEN }\n\n    static final class Car {\n        final String id;\n        int floor, target;\n        State state = State.IDLE;\n\n        Car(String id, int floor) {\n            this.id = id;\n            this.floor = floor;\n        }\n\n        void assign(int next) {\n            if (state != State.IDLE) throw new IllegalStateException(\"car already assigned\");\n            target = next;\n            state = floor == target ? State.DOOR_OPEN : State.MOVING;\n        }\n\n        void tick() {\n            if (state == State.DOOR_OPEN) {\n                state = State.IDLE;\n            } else if (state == State.MOVING) {\n                floor += Integer.compare(target, floor);\n                if (floor == target) state = State.DOOR_OPEN;\n            }\n        }\n    }\n\n    static final class Dispatcher {\n        final List<Car> cars;\n        final Queue<Integer> calls = new ArrayDeque<>();\n\n        Dispatcher(Car... cars) {\n            this.cars = List.of(cars);\n        }\n\n        void request(int floor) {\n            if (floor < 0 || floor > 9) throw new IllegalArgumentException(\"invalid floor\");\n            calls.add(floor);\n            assignWaiting();\n        }\n\n        void tick() {\n            cars.forEach(Car::tick);\n            assignWaiting();\n        }\n\n        private void assignWaiting() {\n            while (!calls.isEmpty()) {\n                int floor = calls.element();\n                var nearest = cars.stream().filter(c -> c.state == State.IDLE)\n                        .min(Comparator.<Car>comparingInt(c -> Math.abs(c.floor - floor))\n                                .thenComparing(c -> c.id));\n                if (nearest.isEmpty()) return;\n                nearest.get().assign(calls.remove());\n            }\n        }\n    }\n\n    public static void main(String[] args) {\n        Car a = new Car(\"A\", 0);\n        Car b = new Car(\"B\", 5);\n        var dispatch = new Dispatcher(a, b);\n        dispatch.request(4);\n        dispatch.request(2);\n        dispatch.request(3);\n        if (a.target != 2 || b.target != 4 || dispatch.calls.size() != 1) throw new AssertionError(\"assignment\");\n        dispatch.tick();\n        if (a.floor != 1 || b.floor != 4 || b.state != State.DOOR_OPEN) throw new AssertionError(\"first tick\");\n        dispatch.tick();\n        if (a.state != State.DOOR_OPEN || b.target != 3 || !dispatch.calls.isEmpty()) throw new AssertionError(\"oldest waiting call\");\n        dispatch.tick();\n        if (b.floor != 3 || b.state != State.DOOR_OPEN) throw new AssertionError(\"arrival\");\n        System.out.println(\"Nearest idle dispatch, door safety and waiting call verified\");\n    }\n}"
    },
    {
      "title": "Trace the result",
      "table": [
        [
          "Time",
          "Cars"
        ],
        [
          "Begin A=0, B=5. Calls 4, 2, 3 arrive.",
          "B gets 4, A gets 2, and 3 waits."
        ],
        [
          "Tick 1",
          "B reaches 4 and opens. A advances to 1."
        ],
        [
          "Tick 2",
          "B closes and takes waiting call 3. A reaches 2 and opens."
        ],
        [
          "Tick 3",
          "B opens at 3. A closes at 2."
        ]
      ]
    },
    {
      "title": "Practice and review",
      "text": "Add a tie-break test with two idle cars equidistant from the call.",
      "points": [
        "Set A=0, B=4 and request 2. Call the dispatcher with B listed first.",
        "A should take the request because ID breaks distance ties."
      ]
    }
  ],
  "examples": [
    [
      "Begin A=0, B=5. Calls 4, 2, 3 arrive.",
      "B gets 4, A gets 2, and 3 waits."
    ],
    [
      "Tick 1",
      "B reaches 4 and opens. A advances to 1."
    ],
    [
      "Tick 2",
      "B closes and takes waiting call 3. A reaches 2 and opens."
    ],
    [
      "Tick 3",
      "B opens at 3. A closes at 2."
    ]
  ],
  "pitfalls": [
    "Assigning a moving car in this simple policy would overwrite its current target.",
    "Using the nearest new caller instead of FIFO can defer older calls repeatedly.",
    "Mechanical safety interlocks, hall direction and passenger destinations need explicit models in a real system."
  ],
  "quiz": [
    [
      "Which car takes a call four when idle cars are at zero and five?",
      [
        "Car at zero",
        "Both cars",
        "Car at five"
      ],
      2,
      "The nearest idle car is one floor away."
    ],
    [
      "When can a car move away after opening doors?",
      [
        "After doors close",
        "As soon as the dispatcher receives another call",
        "Before the arrival tick ends"
      ],
      0,
      "The state machine allows motion only outside DoorOpen."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "Add a tie-break test with two idle cars equidistant from the call.",
      "a": [
        "Set A=0, B=4 and request 2. Call the dispatcher with B listed first.",
        "A should take the request because ID breaks distance ties."
      ]
    },
    {
      "level": "Medium",
      "q": "Add hall-call direction and passenger destinations.",
      "a": [
        "Separate a hall request from cabin destination events.",
        "Teach a LOOK-style route policy and track oldest wait time to detect starvation under continuing demand."
      ]
    }
  ],
  "recap": [
    "The dispatcher assigns calls. Each car owns its floor, target and door state. New work can be assigned only when a car is idle and its door is closed. The model's FIFO queue gives older calls priority when a car becomes idle.",
    "B gets 4, A gets 2, and 3 waits.",
    "B reaches 4 and opens. A advances to 1."
  ]
});
})();
