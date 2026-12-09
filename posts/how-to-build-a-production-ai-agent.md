---
title: How to approach building a production AI agent
date: 2026-12-09
summary: A practical order of work for taking an agent from a demo to something you can trust with real users, from loop design to cost.
tags: ai, agents, engineering
---

A demo agent and a production agent look the same for the first five minutes. Then a real user asks something odd, a tool times out, and the model confidently does the wrong thing. Most of the work in production is everything around the model call.

I have been studying this properly, so here is the order I would work in, and why. The numbers below are rules of thumb to start from, not laws. Measure your own.

## 1. Start with the job, and the simplest shape that does it

Write one sentence: "The agent takes X and produces Y, and it is correct when Z." If you cannot finish it, you are not ready to build.

Then pick how much freedom the model gets. Think of it as a ladder:

- **A fixed pipeline** with no model decisions. Predictable, cheap, easy to test.
- **A workflow** where the steps are fixed but the model decides inside some of them.
- **A partly agentic system** where the model picks tools, but you define the steps and the permissions.
- **A fully autonomous agent** where the model picks everything. Powerful, but unpredictable, costly and hard to debug.

Most real products live in the middle. Start at the lowest rung that works and climb only where the task truly needs it.

## 2. Know the loop, and give it a stop rule

Every agent is the same loop: observe, decide, act, update, stop. The model reads what it has, picks an action, your code runs it, and the result goes back in.

The stop rule is not optional. An agent with no ceiling will eventually loop and burn money. Set a budget on steps, time and tokens. A live support agent might get 5 to 8 steps and 30 seconds, while a background research agent can get far more. Hitting the limit should hand the case to a person, not fail silently.

Keep five building blocks in mind, and do not forget the last two: the **model**, the **tools**, the **memory** (what it knows), the **state** (where it is in the job) and the **guardrails** (what it is allowed to do).

## 3. Build the evaluation before the agent

This is the step people skip, and it matters most. Collect 50 or so real examples with the answer you would accept for each. Mix normal cases, edge cases, a few attacks, and multi-turn conversations.

Now you have a number, and every change to a prompt, a model or a tool either moves it or does not. Without it you are guessing.

Measure four things, not one: **accuracy**, **reliability** (correct every time, not once), **latency** and **cost**. A 94% agent that takes ten seconds and fifty cents a task can be worse than a 90% one that takes two seconds and eight cents.

Grade more than the final answer. Check whether it picked the right tool, passed the right arguments, and stopped when it should have. Use cheap rule checks on every reply, a stronger model as a judge on samples, and humans on new features. Do not let a model grade its own work.

## 4. Design tools like an API for a careful stranger

The model never runs anything. It writes a request, and your code decides whether to run it. That one fact shapes the whole safety story.

Tools are where agents succeed or fail:

- Write the description to say what the tool does, when to use it, and what it returns. Vague descriptions cause wrong tool choices.
- Use clear types and fixed choices where you can.
- Keep the set small. Around 3 to 5 tools per request is easy for a model, and past 10 similar tools it starts to confuse them. If you have many, pick the relevant few before the call.
- Validate every argument in code, even when the provider enforces a schema.
- Return clear errors the model can act on. The scary failure is not a crash. It is the agent pretending a tool worked and inventing an answer.
- Run independent calls in parallel, and dependent ones in order.

If you connect many tools or systems, look at MCP, an open standard that lets an agent discover tools from servers instead of hardcoding each one.

## 5. Treat memory and state as different things

The model forgets everything between calls, so you hand it the context each time. That context has a size limit, so managing it is a real job.

- **Memory** is what the agent knows: this conversation, and facts about the user across visits.
- **State** is where the agent is: "step 2 of 4, waiting for the order lookup."

Keep them apart. For long chats, keep a sliding window of recent turns plus a short summary of older ones, and start compressing well before the window is full, because one large tool result can eat thousands of tokens at once. For long-term memory, store short structured summaries, not raw transcripts, and load them at the start of a session.

## 6. Ground it in your own data

When the agent answers from documents, retrieval quality sets the ceiling. If the right passage never reaches the model, no prompt can fix it.

- Split documents into chunks that keep their meaning, with a little overlap so answers on a boundary are not lost.
- Use hybrid search, which combines meaning with keyword matching. Pure meaning search is weak on exact codes and product names.
- Add a reranker for high-stakes questions. It re-orders the top results by reading the question and each passage together, at the cost of some extra delay.
- Set a minimum relevance score. If nothing clears it, the agent should say it does not know.
- Measure retrieval on its own, before the final answer: did the right passage show up?

Use retrieval for facts that change, and fine-tuning for how the model behaves. My own RAG project uses hybrid retrieval and a reranker for exactly this reason.

## 7. Split into several agents only when one keeps failing

Start with one agent. Consider splitting when the prompt grows past a few thousand tokens, the behaviors clash, you have too many tools, or one failure takes down everything. Even then, go to two or three agents, not ten.

There are two common shapes. A **supervisor** sends each request to one specialist. A **pipeline** runs specialists in order, each using the last one's output. Agents talking freely to each other are hard to trace and can loop, so avoid that for anything customer-facing. A quick test: if merging two agents changes nothing, they should have been one.

## 8. Plan for failure from day one

Decide ahead of time what happens when things break.

- **Retry with backoff and jitter** for temporary errors. Wait 1, then 2, then 4 seconds, plus a small random delay so many agents do not retry at the same moment.
- **Fall back** to something else: cached data, another model, a queue for a person. Never guess a result.
- **Degrade gracefully.** If payments are down, the agent can still answer questions. Tell it what is unavailable, because an honest limit beats a confident lie.
- **Make writes idempotent.** If a refund succeeds but the reply is lost, a retry must not pay twice. Give each action a unique key and return the first result when you see it again. Build the key from the business action, not from the model's call ID.

## 9. Put the hard rules in code, not in the prompt

The model decides what to try. A separate layer decides whether it is allowed.

Rules in a prompt are soft, because the model follows them most of the time. Rules in code are hard. Put limits on money, data access and scope in code. For example, a refund over a set amount goes to a person no matter what the model says.

Prompt injection is real, and not fully solved, so use several layers: check inputs, set a clear priority of instructions, filter outputs for personal data and leaks, and log everything. Watch for the indirect kind. A review or web page the agent reads can hide instructions, so treat anything the agent reads as data, never as commands.

Bring a human in for risky actions, but only those. Reviewing everything is slow and costly. If people approve nearly everything, your threshold is too strict. If they reject a third, the agent's reasoning needs work.

## 10. Make it observable

Log every run as a trace: the input, each model call, each tool call with arguments and results, the time, the tokens and the cost. When a user says "it was wrong last Tuesday", you should be able to open that run and see whether the problem was retrieval, the wrong tool, or bad reasoning. The fix for each is different.

Watch a few numbers over time, because quality drifts even when you change no code: latency, error rate, how often it escalates to a person, cost per task, and how often it makes things up.

## 11. Keep cost and speed in check

Cost is tokens in times price, plus tokens out times price, and output costs more. The big levers:

- **Route** easy requests to a small, cheap model and hard ones to a larger one.
- **Cache** at three levels: the provider's prompt cache, similar-question answers in your app, and tool results with sensible expiry. Never share a cached answer that contains one user's data.
- **Trim** the system prompt and the number of retrieved chunks.
- **Stream** the reply so it feels fast, and run independent calls in parallel.

For scale, keep servers stateless and put state in a shared store, so any server can serve any user. Put slow background work in a queue.

## 12. Ship in stages

Do not go from demo to everyone in one step.

1. Run it on your evaluation set until it passes a bar you chose in advance.
2. Run it in shadow mode, where it decides but a person still acts.
3. Release to a small group with human review on the risky actions.
4. Widen access as the numbers hold, and keep a one-step way to turn it off.

Rerun the evaluation every time you change a prompt, a model or a tool. Models change underneath you, so treat an upgrade like any other code change.

## The short version

Start simple, give the loop a budget, build the test set first, design safe tools, separate memory from state, ground answers in good retrieval, plan for failure, put hard rules in code, record everything, and release slowly. The model is the smallest part of a reliable agent.

If you are building one, I would love to hear which of these steps hurt the most. I will write more on evaluation and retrieval next.
