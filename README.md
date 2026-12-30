# dsh-duo

**English** · [简体中文](README.zh-CN.md)

**See the plan early. Talk it through while work continues in the background.**

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

You ask an agent to investigate a failing test. After a long stream of tool calls, you discover it’s halfway through rewriting the module. On the next task, you ask for a rough draft and it wants every formatting decision up front.

Then you have a new idea. Can you explore it without stopping the job or accidentally changing the brief? Can you find out what’s done without reading the entire tool log?

dsh-duo is a plugin for DeepSeek Harness (DSH). **The main agent stays in the conversation with you while subagents research, edit files, and run tests in the background.**

## When should I use Duo?

You can use Duo for almost anything, from designing a poster to building a product. **Turn it on when you want to steer a draft, explore an idea, or see what’s ready before the whole job is done.**

Imagine you’re planning a product launch. The invitations are half written when the venue changes and someone suggests a livestream. You can handle both in one message:

> We’ve moved to the ground-floor exhibition hall. Update the invitation and check-in directions. The livestream is still an idea. Talk me through what we’d need, but leave it out of the invitation. What’s ready to share with the team?

The main agent can pass the venue change to the subagent working on the materials, talk through the livestream with you, and summarize what’s ready for review. The confirmed change moves forward while the open question stays open.

| What you want to do | What you might say |
| --- | --- |
| Check direction early · Product design | “Show me the first-time user flow first. Keep mapping out the other screens while we talk about the visual style.” |
| Refine a draft · Visual design | “I like the white space in the second version. Use that direction for the poster and try a portrait layout for mobile too.” |
| Add a requirement · Software development | “Export only the orders that match the current filters. What can I try now? Which tests are still pending?” |
| Explore an idea · Writing and presentations | “How would it feel to open with a customer story? Let’s talk it through. Keep drafting the body from the original outline.” |
| Flag findings early · Research | “Summarize the evidence so far. If two studies disagree, let me know so we can look at why.” |

## One request, two questions, and a draft already underway

> Plan a two-hour book club session for my team.

**See the assumptions while they’re easy to change.** In the session below, the first turn took 32 seconds. The main agent proposed an in-person session for 8–12 people, handed off the draft, and asked two questions. Who’s coming? What should everyone leave with? If you actually meant 50 people on Zoom, this is your chance to say so.

**Keep talking while the draft takes shape.** The user confirmed a small in-person group aiming for a shared understanding and one action per person. While the agenda was still being written, the main agent added a printable facilitator’s card to the background task. You can also explore an idea before committing to it. Try sending these two messages in turn.

> What would be hardest to run online? Let’s just discuss it. Keep drafting the in-person version.

> Let’s stick with in-person. Add a short opening script for the facilitator.

**Get updates without chasing them.** A progress table showed what was settled, what was being written, and what still needed checking. When the subagent finished, the main agent verified the 120-minute total, explained three corrections, and delivered the agenda with the printable card.

Duo prompts subagents to flag milestones, blockers, and key findings as they happen. The main agent is asked to relay each update in one to three lines and call out any decision you need to make. Timing and reporting depend on the model and task. The 32 seconds above describe this run.

<details>
<summary>View the full DSH conversation in Chinese, from the first plan to the finished agenda</summary>

![DSH chat showing two questions, a progress table, a completion notice, and the final agenda](docs/reading-club.png)

</details>

## Install v1.1.1

Check your version with `dsh --version`. Duo 1.1 targets DSH 0.4.x starting at 0.4.0-rc.1. For DSH 0.2.x, use Duo 1.0.

For DSH Web, run the following command and restart the instance.

```sh
dsh plugin --profile web add dsh-duo
```

To install the v1.1.1 release from GitHub instead, run:

```sh
dsh plugin --profile web add github:AH-NAN/dsh-duo#v1.1.1
```

For Desktop, replace `web` with `desktop`. Make sure the CLI and desktop app use the same configuration directory.

## Three ways to turn on Duo

Duo is off by default. **With Duo off, your agent works exactly as it does in DSH.** Duo adds no instructions, imposes no tool restrictions, and leaves task delegation to DSH.

- **Session button** — Click the Duo button below the chat input to switch Duo on or off for this session.
- **Chat command** — Enter `/duo on` to enable Duo or `/duo off` to disable it.
- **Workspace default** — In DSH settings, open dsh-duo and add a known workspace or enter its absolute path (`duoWorkspaces`). New sessions in that workspace start with Duo on.

The button and commands override the workspace default for the current session only. Use `/duo status` to check the current setting.

### Try the book club example

> Plan a two-hour book club session for my team. Show me your plan and assumptions first, and start drafting in the background. Ask only the two questions that would most change the agenda.

While the draft is underway, send a follow-up.

> Add a printable quick-reference card for the facilitator. What’s decided so far, and what’s still in progress?

## Uninstall

```sh
dsh plugin --profile web remove dsh-duo
```

Use the same profile you installed into, then restart DSH.

## License

[MIT](LICENSE)
