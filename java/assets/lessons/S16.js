(function () {
  "use strict";
  window.JAVA.registerLesson({
  "code": "S16",
  "summary": "The extraction lab starts on your laptop. Package it so another learner can boot the same app and see when it can serve requests.",
  "slides": [
    {
      "title": "Packaging and deploying a Spring Boot app",
      "text": "The extraction lab starts on your laptop. Package it so another learner can boot the same app and see when it can serve requests.",
      "m": "flowchart LR\n  C[Source and tests] --> J[Maven package: runnable JAR]\n  J --> I[Java 21 container image]\n  I --> R[Container process]\n  H[Readiness check] --> R\n  R --> A[Serve requests]"
    },
    {
      "title": "Trace the workflow",
      "text": "Use java/labs/spring-ai. Maven runs tests and builds an executable JAR. The Dockerfile copies that JAR into a runtime image under a non-root user. Runtime profile and secrets come from the environment. The lab binds to loopback by default; the target command overrides it inside the container and binds the host port to loopback."
    },
    {
      "title": "Worked implementation",
      "text": "A Dockerfile makes the exact runtime stages visible. Buildpacks can create an image from the project without a custom runtime recipe.",
      "code": "mvn package\ndocker build -t studyapp-spring-ai-lab .\ndocker run --rm -e SERVER_ADDRESS=0.0.0.0   -p 127.0.0.1:8080:8080 studyapp-spring-ai-lab\ncurl -f localhost:8080/actuator/health/readiness",
      "lang": "bash"
    },
    {
      "title": "Change the constraints",
      "text": "Readiness affects which instance receives traffic. Liveness should flag a process that cannot recover by continuing to run. A slow downstream dependency can lower readiness without requiring repeated process restarts. Set heap and concurrency with room for native memory."
    },
    {
      "title": "Verify the behavior",
      "text": "From the lab directory run the packaged app without a provider key. Verify that readiness returns UP, send the fixture request in the lab README, then stop it during a request. Record what completed before the shutdown deadline."
    }
  ],
  "examples": [
    [
      "Two build options",
      "A Dockerfile makes the exact runtime stages visible. Buildpacks can create an image from the project without a custom runtime recipe."
    ],
    [
      "Graceful stop",
      "The process stops taking new work and gives existing requests a bounded time."
    ]
  ],
  "pitfalls": [
    "Baking an API key into an image layer.",
    "Publishing the teaching lab on a public interface or assuming its liveness check confirms every dependency."
  ],
  "quiz": [
    [
      "Which signal should a load balancer use before sending traffic to a new instance?",
      [
        "The readiness result",
        "Whether its image exists",
        "Whether JVM startup printed a version"
      ],
      0,
      "Readiness evaluates traffic eligibility for the running process."
    ]
  ],
  "practice": [
    {
      "level": "Medium",
      "q": "From the lab directory run the packaged app without a provider key. Verify that readiness returns UP, send the fixture request in the lab README, then stop it during a request. Record what completed before the shutdown deadline.",
      "a": [
        "A Dockerfile makes the exact runtime stages visible. Buildpacks can create an image from the project without a custom runtime recipe.",
        "The process stops taking new work and gives existing requests a bounded time.",
        "Readiness affects which instance receives traffic. Liveness should flag a process that cannot recover by continuing to run. A slow downstream dependency can lower readiness without requiring repeated process restarts. Set heap and concurrency with room for native memory."
      ]
    }
  ],
  "recap": [
    "Readiness evaluates traffic eligibility for the running process.",
    "Readiness affects which instance receives traffic. Liveness should flag a process that cannot recover by continuing to run. A slow downstream dependency can lower readiness without requiring repeated process restarts. Set heap and concurrency with room for native memory."
  ]
});
})();
