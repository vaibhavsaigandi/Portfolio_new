---
title: How to approach building a production AI agent
date: 2026-12-09
summary: A practical order of work for taking an agent from a demo to something you can trust with real users.
tags: ai, agents, engineering
---

A demo agent and a production agent look the same for the first five minutes. Then a real user asks something odd, a tool times out, and the model confidently does the wrong thing. Most of the work in production is everything around the model call.

Here is the order I would work in, and why.

## 1. Start with the job, not the agent

Write one sentence: "The agent takes X and produces Y, and it is correct when Z." If you cannot finish that sentence, you are not ready to build.

Then ask the honest question: does this need an agent at all? A fixed sequence of steps with one or two model calls is cheaper, faster and easier to debug than a loop where the model decides what to do next. Use an agent only where the path really cannot be known ahead of time.

## 2. Build the evaluation before the agent

This is the step people skip, and it is the one that matters most. Collect 30 to 50 real examples of the task, with the answer you would accept for each. Include the ugly ones: vague requests, missing data, requests the agent should refuse.

Now you have a number. Every change to a prompt, a model or a tool either moves that number or it does not. Without it, you are guessing, and every fix risks breaking something you cannot see.

Grade more than the final answer. Also check whether the agent picked the right tool, passed the right arguments, and stopped when it should have.

## 3. Keep the loop small and boring

The core of an agent is a loop: the model reads the state, picks an action, you run it, and the result goes back in. Keep that loop short and explicit.

- Put a hard limit on steps, tokens and time. A loop with no ceiling will eventually find a way to spend your whole budget.
- Make the state visible. You should be able to print everything the model saw at each step.
- Prefer one capable agent with good tools over many agents talking to each other. Every extra agent adds a place for errors to hide.

## 4. Design tools like an API for a careful stranger

Tools are where agents succeed or fail. A model reads your tool description the way a new teammate reads documentation, so write it clearly.

- Give each tool one job and a name that says what it does.
- Validate every argument. Never trust model output as input to your systems.
- Return short, useful errors the model can act on, such as "date must be YYYY-MM-DD", not a stack trace.
- Make risky tools safe by default: read-only first, and a confirmation step before anything that sends, spends or deletes.

## 5. Ground it in your own data

When the agent has to answer from your documents, retrieval quality sets the ceiling. If the right passage never reaches the model, no prompt can fix that. Measure retrieval on its own, separate from the final answer: for each test question, did the correct passage show up in the top results? Fix that first, then tune the prompt.

Also make the agent show its sources. It makes answers easier to trust and much easier to debug.

## 6. Plan for failure from day one

Things will go wrong, so decide ahead of time what happens.

- **Retries with backoff** for network and rate-limit errors, and no blind retries for actions that are not safe to repeat.
- **Timeouts** on every call.
- **A fallback** when confidence is low: ask the user a question, hand off to a person, or say "I don't know".
- **Guardrails** on input and output, including checks for private data and for instructions hidden inside documents the agent reads.

That last point deserves attention. Any text the agent reads, such as a web page, an email or a file, can contain instructions. Treat it as data, never as commands, and limit what the agent is allowed to do on its own.

## 7. Make it observable

Log every run as a trace: the input, each model call, each tool call with its arguments and result, the cost, and the time taken. When a user says "it gave me a wrong answer last Tuesday", you should be able to open that exact run and see why.

Track a few numbers over time: task success rate, cost per task, latency, and how often a human had to step in.

## 8. Ship in stages

Do not go from demo to everyone in one step.

1. Run it on your evaluation set until it passes a bar you chose in advance.
2. Run it in shadow mode, where it makes decisions but a person still acts.
3. Release to a small group with a human reviewing the risky actions.
4. Widen access as the numbers hold, and keep a one-step way to turn it off.

Every time you change the prompt, the model or a tool, rerun the evaluation before it ships. Models change underneath you, so treat an upgrade like any other code change.

## The short version

Define the job, build the test set, keep the loop small, make tools safe, ground answers in good retrieval, plan for failure, record everything, and release slowly. None of it is glamorous, and all of it is what separates an agent people try once from one they rely on.

If you are building one, I would love to hear which of these steps hurt the most. I will write more on evaluation and retrieval next.
