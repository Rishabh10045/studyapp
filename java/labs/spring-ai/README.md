# Spring and Applied AI lab

Use Java 21 and Maven 3.9+. The default configuration uses a local fixture model
with a fixed answer. No API key is required for the tests or first walkthrough.

```sh
mvn test
mvn spring-boot:run
```

In another terminal:

```sh
printf 'Running shoes\nPrice: 1299 cents\n' |
  curl -sS --data-binary @- -H 'Content-Type: text/plain' http://127.0.0.1:8080/price
```

The response contains `priceCents: 1299` and the matching evidence. Change the
input to `Price: 2999 cents` while the fixture stays the same. The endpoint
returns HTTP 422 because the evidence cannot support the fixture's prediction.

| Lessons | Work in the lab |
| --- | --- |
| S16 | Package the JAR, start the container and check readiness |
| S17–S18 | Trace ChatClient, change the fixture and check evidence validation |
| S19–S20 | Use the lesson fixtures to add retrieval and test it independently |
| S21–S23 | Add the lesson's read-only tool, isolated memory and optional local MCP round trip |
| S24 | Run the evaluation test. Extend the labeled cases and compare with a deterministic extractor |

The repository supplies the extraction and scoring baseline. Retrieval, tool
calling, memory and MCP walkthroughs are exercises to implement on top of it.
This app is a local teaching fixture with no user-facing deployment configuration.

For the container exercise:

```sh
mvn package
docker build -t studyapp-spring-ai-lab .
docker run --rm -e SERVER_ADDRESS=0.0.0.0 -p 127.0.0.1:8080:8080 studyapp-spring-ai-lab
```

Check `http://127.0.0.1:8080/actuator/health/readiness`. The application binds
to loopback by default. The container command enables the published port and
keeps access on host loopback.

For an optional provider experiment, configure `OPENAI_API_KEY` privately in
the process environment and enable the `live` profile. Use synthetic inputs
and track request cost. The automated tests always use the local fixture.
