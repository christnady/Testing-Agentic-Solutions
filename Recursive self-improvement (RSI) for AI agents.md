Recursive self-improvement (RSI) for AI agents-20261105_140208-Meeting Recording
November 5, 2026, 1:02PM
39m 5s

Christina Farag started transcription

Denys Vasyliev   0:04
And the real example how we use it, give you some overview of the system itself and bring you some kind of ideas, you know, because of today in the agentic era,
For QA, is the really important to start dig?
Deep in in all related authentic stuff, and it's not just the observability.
or not just there to trace what agents did in a one second because of it's not a scalable because of.
Agents, it's not something like microservice, because of we in the neuron, for example, we spend...
years with the limited scope of microservices. In the agentic era, today it can be 1 agent, tomorrow 100, and day after tomorrow 10 thousands. So that's why the flow to evaluate.
The agent before it's running the.
It's not, again, it's not a microservice. It's agent, not deterministic. So that's why you should evaluate it continuously. And this evaluation should be useful because of, again, as it traces, for example, we can emit a million traces, but in case of no one use it,
is just the nothing. We pay for nothing. So that's why we talk today, we will talk about the feedback loop. So backward loop that we can reuse to make it as much as possible.
Automatic way, so...
Today we talk about the Ego. This is the part of the triage system, but this is the separate independent project. It's already open sourced. So, and we, in the triage, we already use it. So what's the main focus of this system?
is to continuous evaluation, recursive self-improvement, and self-correction loop for the agents. So first, continuous evaluation, we build some system that agents run and send the
standard telemetry by hotel to us. We can evaluate everything, what's happened with the agents in real time with the samplers.
The second one, we build some kind of verdict and proposal to change because if in case of the evaluation score is low.
It's not something that humans should, or QA, for example, should just back to the dev. Okay, so there is a low numbers, you should improve and that's it. So this is the wrong way because it's never happened. So that's why.
We should, in case of the low numbers, we should determine what was wrong. We should.
Build the proposition to to to improve this proposition can be read.
themselves to understand what I did wrong because of I got the task, I did the, I don't know, I spent 100,000 of tokens and my result is wrong. Human not happy with the, so what is the problem?
So, we can give them the way to for some self-analysis and to correct themselves in real time, and this correction is the something we can build the loop.
where the human can just observe and correct this loop instead of to be a part of this loop and a bit a blocker or bottleneck of this loop. Because if again, for 1000 agents, there is no chance to any team
to intercept everything and correct something and whatever. So that's why I have built this system. And the main thing is, again, activity. So what's exactly going on. So without any intervention, so you just observe. So it can be used by
monitoring team, developers, and everything, if everything fine, just on top of this, the usage, the cost, because we can have a spike, and we already discussed Hamza with you with this system, I already catch the certain.
bugs in the agents with the dead loops and whatever because of this spike of usage of the of the activity and whatever this you immediately notice that something wrong. So you can in real time you can stop the second because of in case we run the agent as a black box.
You, you will bring it will bring you the problems with the cost, with the with the certain calls, and probably with the security, so that's why we should have this gate.
The continuous evaluation, this is the something we, again, we have a list of activities, all these activities.
has the span. Span is for the tracing. So what we can do, we can sampling the spans, for example, this voice session, this agent, and that one, and evaluate it in real time with the...
LLM as a judge or decision model as a judge. I will show you in a few minutes. So, and it will be the scoring of the evaluation list. And after, we can bring on top of this the self-correction by the agent.
Okay.
So this is the something I will show you. There is a specification. Let me give you a bit schema how it works. It's nothing that you should dig dive, but...
to understand. So we have some kind of senders. This is the source. It can be agents, it can be some kind of IDs, or it can be just the source file for any telemetry system. So we are.
open with the protocol. So our main protocol is the OTLP. This is the hotel defined protocol. This is the standard. So we have a senders, we have ingest.
Next, we have certain store storage here. Storage is for historical data, and also we should be focusing on it because of probably some kind of sensitive information can be there and whatever, so that's why we're focusing to.
To make it securely, so to store this agents, let's say, session securely for the certain period of time, so there is there is some kind of retention mechanism should be done. The main loop is the evaluation, so we have a...
Online evaluation, this is the again sample score and detect, so we give the we bring the sample, we we can compare it with the some kind of golden set that this golden set can be predefined.
by human or even agent with the self-reflection can build for themselves also the golden set. So because of, again, this is the should be a loop.
And we have a diagnosis, we have a correction, verification, and also we propose any interface to interact with the system. It can be web UI, I will show you MCP, or it can be like a...
Probably the MCP is the most for agent to agent and web UI and rest for anything you can build on top. For sure, there is a skill because of the complex system is the better to manage with your own agent.
and we provide the skill and so your agent can just use the system and give you results. Because of to deep dive with the tool for the team, it can be time consuming.
Yeah.
I will skip this stuff. Yeah, this is the multi-tenant system. So it can be per team, it can be per agents, it can be per department or something. So there is a support.
operation, there is a isolation. So because of we should again, because of agents can work with the sensitive data or something. So that's why we should control this accessibility level. What's next?
How the evaluation?
works. So we work with the session because of what is the agent? Agent is the harness plus model. So what is the harness? Harness and everything that not model. But the main point of agent is to...
spin up the process. This process is the something that we have a task, we have a loop, and we have a model. So this process called the model, model called the tools and everything. So we have this interaction and this interaction from the start to the end. This is the session.
So we work with the session. In case of the, for example, let me show you the UI here.
Oh.
For example, we have at the moment for all, it's about 18,000 of sessions. So this session is the something, for example, let me Gemini.
Gemini session. So what is the Gemini session? Is the, for example, for the for the Saturn, yeah, this is the term.
This is the something user ask and something that agents answer. So the session has the dates, they have a token in, token out, and how many seconds it cost. Yeah. So we can estimate on it everything we want.
Also, we have a we have a pure telemetry here. You can see this is the hotel stack native with the Gen. AI.
Semantic.
And you can instrument it with any metric you would like to have to evaluate. So this is the session, how the session work. So and next we run something based on this session to evaluate.
Is it good? Is it not? Is A hallucination, is a security risk, or this is the two trajectory wrong or something? So, ego.
propose the set and predefine it.
evaluation sets and it's not limited, so you probably want to extend it with your own, but predefine it is something that we use the continuously automatic. So the evaluation set can be, I don't know, we can use the rubric.
We can use the trajectory, so how a model choose the right tool to run.
response is a match or it's not. The quality of the, for example, model stay in the same topic and not hallucinated or not the red hearing. So for, I don't know, to lose the, to lose the follow.
So is it safe or there is some kind of hallucination on everything? So is it able to multi-run? Because for example, with the second session, it can be...
10s of the terms because of model can run different tools and everything. So we should evaluate how it's going because of, again, it can spend 50-50 tool call and give you low level low.
level results, but you spend, you spend the time, you spend the tokens and whatever, so you should evaluate this stuff. And we use also the Jeff style. So this is the decision model. Because of a lemon charge, this is the one thing. So we can.
run the reasoning model to evaluate the session. And also we can use decision model. Decision model is the fast chip and it give you the score. So is it okay or not? Is it business site or this is the game site?
So, such things, so we can use that, yeah, yeah, Ankit.

Ankit Nigam   15:27
Dimitri, thanks. Dimitri, I have a, Denys, sorry, I have a question here. If I want to relate you to the real world example, like we are from the quality engineering team, we have our own agents. You have already seen that STLC cycle that we people have created. We also have not this triage, but another triage that fix our.
bugs, for example, that occurs in the cycle. So if I want to relate it to that, the complete end to end of quality engineering, where it fits in for us and how it is giving a benefit there. If you can just a little bit show with an, tell us with that example, it would be easy for us to comprehend that, okay.
This is the real world use for us.

Denys Vasyliev   16:09
Yeah, exactly. Yeah. So as a QA team, I can ask you, so I have a triage. Yeah, this is the system that use it in the company and whatever. I would like to QA process here. So, and triage is the something, let me show you.
For example, this is the number of processes. This is the multi-agentic system, and it's called a lot processes under the hood. Every second, any schedule and whatever. And also,
It use the agents that always on, and they they run something, so, and this is the question to QA: how you can how you can test it, how you can give me the, I don't know, proposition or certain level.
to score the level of this is okay or not, it works or not. So this is exactly the problem.
How you can solve this? So first you need something to evaluate or trace the agents. And probably you want to make it continuously because of this is the live system. The agent works.
24 7, the usage, you can see the difference, the difference loops, they spent a different number of money and tokens. So this is the something you would like to evaluate. And that's why.
When I ask you to, can you, can you give me the, you know, QA results about the triage, you should do something. Probably you have, I don't know, traditional stuff, some kind of...
Grafana graphics on everything and whatever, but this is the single snapshot only. The thing you would like to use here, again, should be continuously. So the same as your synthetic test, for example, against the neuron, but you know, you have a scheduler, yeah, so.
So you have a, for example, stable environment and you have some kind of test windows to you run the, I don't know, synthetic test, probably you want to have the same.
for the agents, but the traditional way is a bit different from the agentic. Because of agent always on, it's do something not deterministic. So you cannot adjust the synthetic it because of you, you will get probably the same each time, but it's not working for the non-deterministic.
Agents, you know, so this is the this is the way, so you got, for example, we have a charts here, so you can you can you can work for, for example, give me the...
So, and the system will will answer something, you know, I can I can ask something else, and it's immediately immediately here you can see this is the chart, this is the my my question, and this is the which.
To its call and everything, you should.
have ability to test this request, this answer to this request is the correct or not. Because if I am as a SRE, for example, I rely on it. So the market publishing is a problem and explore pipe downtime persist on def and stable. Is it true or not?
So, that's why I needed this core, you know, and near the synthetic test, nothing can help you here because of this is the real-time information and real-time data, and...
Agent use the memory, so we have a certain points with the, let's say, potential problem, because if memory can be poisoning, the tool goal can be wrong, the hallucination of model itself can give me the some kind of...
results, you know, or even it can be compromised or something. So this is the why.
Probably we would like to initiate this discussion to extend QA practice with the agentic evaluation.

Hamza Bouhelal   21:13
Yeah.

Denys Vasyliev   21:14
Yeah, so...

Hamza Bouhelal   21:17
Maybe just for me to add on that, so some use cases which you might relate to a bit better, because I'm not sure how much familiar you are with Triage, but you don't need to stick to this example. You can think of other solutions available right now within Neuron, like Ask Archer or...
Optics, I believe that's how it's called. So these are our solutions which are client facing, which have a higher impact when it comes to security impact, when it comes to quality. And the benefit from having such an integration on top of those solutions is you're not testing at build time, you're testing at run time, and you're not testing only with.

Denys Vasyliev   21:37
Yeah.

Hamza Bouhelal   21:58
your own golden data set. You're also building golden data set from user queries, which you have noticed have gone bad in the past. So you might think of scenarios during development, but at runtime, user might try to work with your system in different ways. And this is where such a solution would, I mean, it keeps gathering the traces for everything that happens in the application.
and it runs evaluation on, it basically will sample those traces and run evaluation on what it thinks is relevant and provide you real-time value for user queries or actual things that happen in production and not during build time.

Ankit Nigam   22:41
So let's take an example of Ask Author or maybe Optic. So they are the client-facing applications. And let's take an example. As a consumer, I am quoting something and asking it as a chatbot. At the background, it's keep on capturing all the results. When I say results,
it's been all the way that the query been fractured into small chunks and then how the query been called upon to the system. It keep on retrieving all those information. And in case it finds some anomaly there, some difference, how it is judged that.
So you have one model working in parallel to another model just to cross evaluate it or how it is overall?

Denys Vasyliev   23:31
Yeah, so here, that's we mentioned the golden set. So we have a certain, for example, the optics or triage or something, they are focusing on something, not in just in general. It's not a ChatGPT, give me something here, the image or here, the business analysis. So we have a scope.

Ankit Nigam   23:47
Mhm.

Denys Vasyliev   23:53
In this scope, the professional, the human, can define what of the...
golden set for this question. For example, give me the, I don't know, prediction of the certain neuron services for the next week or something. So the golden set should be include at least so the right trajectory of the tool calling
So it not should be called the web search, it should call the exactly the, for example, the logs of the application. This is the sample example, you know. And the next, when we get the data, we not analyze the data, we analyze the model answer.
O, in case of the model.
Analyze the or summarize the request from database.
We can, we can evaluate the level, for example, for a currency or hallucination, because of, for example, model have no find the answer, but it's still answer to user with the hallucination numbers.
We should trick this, we should notice this, and we should flag this before it's, you know.
Affect the affect the user, so that's why it's like an umbrella on the what's going on between the between the model and the user. So, again, we are not evaluating the data from the database, we evaluate model.
That understand understood this data and give the reply to the to the customer, so we in the in the middle here and another model that in the charge here they can provide you the evaluation of.
the golden set against the real-time data. So it's aligned or not? Is polite or not? Is hallucination or not? Is it correct? And in case of correct, what is the score of this correction? You know?

Speaker 1   26:15
Yeah.

Denys Vasyliev   26:16
So, it's not like a yes or not is more tricky, you know.

Ankit Nigam   26:16
Mhm.

Speaker 1   26:17
Oh, sorry.

Ankit Nigam   26:22
I got it, I got it, I got it. So it gives its own inferences out of the interaction rather than just giving you some binary output.

Denys Vasyliev   26:30
Absolutely. Here you can see, for example, probably let me show you what is the...
Yeah, you can see it. So this one model, they understand that no, you fail because of the score is low. This for the rubric, you can see that's fine, but this is the proposed action. So because of it's trying to...
to evaluate, but it's didn't propose any actions on this response and something. So this is the semantic, you know, semantic verdict is more smart than just yes and no, you know.

Speaker 1   27:19
Okay, let me summarize this and map to maybe what we have Ankit. So first to validate our understanding and then make sure that this is the same strategy we follow. So let's say in the MCP you created for GTA for our generic framework, right?

Ankit Nigam   27:19
Mm.

Speaker 1   27:38
So.
When we adopted this and when we asked teams to start using, okay, it has a specific scope, which is basically creating automation out of feature files or out of manual test case or whatever. And based on the architecture we have in our framework, our assessment or our strategy on evaluating it.
because it's not deterministic. It's basically getting a feedback from multiple feature teams to see how accurate the automation was created, if it's mapped to the functions and architecture we are using or not, if it's how much token was consumed by creating, let's say, 10 automation scenarios or whatever.
and overall acceptance of the MCP. If maybe we have other checks we are doing, but within the scope of this MCP we created. So this is kind of a strategy we have.
but we do this manually. So we get this feedback from multiple people, multiple teams, and we try to adjust based on the feedback we get and based on the coverage. So for example, it's going well, but maybe if there is no explicit function map, so it will not automate it in the right way or whatever.
So this what we do, this is a very small scope and it's something that we still can manage manually. But by that time, we have like multiple solutions, agentic based and multiple agents working together, it will be hard to manually get this kind of information and each
solution will have a different golden set. So one solution will focus on the consumption maybe more, another solution will focus on quality and accuracy or whatever, or maybe all but in a different kind of priorities. Okay, so this tool is great to help us automate the evaluation.
of the agentic workflows we have. But I have actually, if this is aligned with, so what I explained right now, Denys, do you think this is aligned with what you are working? Great. Okay, so I have some questions to you. First one.

Denys Vasyliev   29:52
Absolutely. Yeah, yeah, absolutely.

Speaker 1   29:59
where we are in terms of this solution, like it's already published, it's POC, it's in which phase we are currently. So this is the first one. Maybe I will ask the other questions after.

Denys Vasyliev   30:14
Yeah, so it's already on our environments. We onboarding our existing agents on it, and we still on the developing for such cases you described. So in case we would like to extend, improve or something, so we are open on it. So it's already in
In in the usage, and we tested each day more and more because of we have a certain agents already running, so, and Symbia Rack is the second in the queue at the moment to to be onboarded, yeah.

Speaker 1   30:54
Right, okay, great. But you still have kind of roadmap, you still have features to add to this solution. Like, okay, okay, another question is how we are testing the solution itself. Are we using like, like self-testing? Is the solution manually automated?

Denys Vasyliev   31:00
Yeah.

Speaker 1   31:16
long-term as well. So is there a strategy for that?

Denys Vasyliev   31:18
Yeah.
Yeah, who monitored monitoring and who tested the tested solutions? Yeah, this is the great question. Yeah, exactly. So, and this is the why we're working. For example, I'm working on the triage, so Hamza working for the Symbia rack. We know what to expect from the system.
And when we use the some tools and we can see the some kind of numbers they produced, we can evaluate it. So at the moment, human in the loop here. So we test it as a developers day-to-day, all this results. Yeah.

Speaker 1   31:54
Okay, but it's mainly we are manually tracking some metrics. We don't have automation. We are not automating the testing process for this solution currently, right? Okay.

Denys Vasyliev   32:03
I have automated process and I can explain. So we have a certain agents, let's say, call it clients. We have an ego that it's evaluate these clients. And here I have my automated agents that knows client and knows the ego.

Speaker 1   32:07
Mahesh.

Denys Vasyliev   32:24
and give me the test results of both of them. So I work in here, you know, out of this situation. So yeah.

Speaker 1   32:31
Utku.
Okay, great. Another question, so we expect the human in the loop, as you mentioned. So here in the process, like how we set it up, if we are testing any agentic solution here in Ego, like when human come in place, like after checking the logs or what?

Denys Vasyliev   32:54
You can see here, so there is a result you can, you can, you can add nodes, you can score it, and after we can, so this is the human in the loop in this course.

Speaker 1   32:54
OKOK, rating.
Okay, yeah, I see. Okay. And sorry, I had another question. Oh, okay. And here, as I can see, mainly this pass or fail, it's based on kind of confidence level or what is this rate, which is 0.21, it's like confidence level or what exactly?

Denys Vasyliev   33:26
Yeah, so we have a we have a certain certain configuration, so what is the threshold pass? What is the what is the our trajectory match and whatever, so you can, it's not a strictly predefined it, you can customize it, yeah, it depends of.

Speaker 1   33:42
Okay, customizable.

Denys Vasyliev   33:47
which model you use as a charge because of this is it can be frontier model, it can be low model and whatever. And next you determinate what kind of thresholds for you for exactly this project, this project, product and everything. So yeah.

Speaker 1   34:04
Okay, if I will test or try this solution, should I use my own tokens or is there something that I can use differently?

Denys Vasyliev   34:13
Now, now what we proposed, we use the symbol as a service, so you just point your service to the this solution and we supply you with the with the tokens and whatever. Next, in case of you would like to

Speaker 1   34:18
Mhm.
Mhm.
Perfect.

Denys Vasyliev   34:32
built on top, build the similar or adopt this and whatever, we can move it to your site or even if you sell for the dev teams this as a product, as a service, we can

Speaker 1   34:46
Mhm.

Denys Vasyliev   34:51
configure it through the team will spend their own project budget to evaluate their own product, but you will manage the service itself. So there is a couple of stuff we can use for budgeting.

Speaker 1   34:59
Lyrics.
Okay, great. Sorry, just out of curiosity, when did you start working on this solution?

Denys Vasyliev   35:16
couple of months. So the triage is about 9 months and this one is about, I don't know, four months or something.

Speaker 1   35:20
Mhm.
Okay, perfect. Okay, this is a very helpful one because we always thought of a strategy, how to test agent workflows, but not actual service or tool. So definitely this is something very empowering, especially if we tried it out and it's working on multiple use cases. So very
Excited to try it out with the team and definitely give you feedback, but also use it in our solutions.

Denys Vasyliev   35:53
Yeah, absolutely. This is the, it will be absolutely great because if you are like a professional team that you know how to do this and you can, your feedback, it's really welcome because we can improve everything you need. So it's not something like
you know, there is a solution, you can use it or not. So you can contribute on this solution. So I'm already pushing it in the open source, so we can do whatever you need for you.

Speaker 1   36:23
Okay.
And last thing, if this is something possible, if you can share with us also the roadmap, so we anticipate what is coming, like, or changes that will happen to the solution. But for now, I don't have a specific date when we can have it tried out or tested, but we'll check.
and feedback you or Hamza once we have a solid answer for that.
But really great effort. Thanks a lot for thinking of it and making this kind of solution.

Ankit Nigam   36:58
Yeah.

Denys Vasyliev   37:02
Yeah, thank you. Thank you. And yeah, we expecting you, you will back to your ideas because of you are the targets audience of for this one. Yeah, and we will appreciate for you for you. Yeah.

Ankit Nigam   37:18
And Denys, how if you want to use it before we close the call, so do we have any documentation to follow if you want to integrate with our services or we have to take a help of Symbio team?

Denys Vasyliev   37:28
Yeah, we have a specification, so everything here, so, and yeah, I can bring you bring up you the dedicated instance and you can do whatever you want.

Ankit Nigam   37:42
Perfect. So if you want to integrate, the next step is you will spin up a new instance for us, and then we can go ahead and integrate our agents, all the agents and service MCPs that we have to it with, and we can keep on monitoring and see how much beneficial it is. Yeah. Yeah, yeah, yeah.

Speaker 1   37:57
We can start with just one agent or one solution. Yeah, okay.

Denys Vasyliev   38:01
For sure. This is the plan instrumentation for your framework. We support different frameworks. So I supply you with the token, and you can just put this token to your sender, let's say.

Ankit Nigam   38:02
Yeah.

Denys Vasyliev   38:20
Instrumentation of OTLP, and that's it, so it's it starts working immediately and you get the numbers and next the the the main game started, so you tweak the golden sets, the parameters, and you ask for improve something and and and so on.

Ankit Nigam   38:41
Great, sounds good. Yeah, perfect. Thank you so much, Denys.

Speaker 1   38:46
Thanks a lot for your time and sharing this and we'll be following up and updating you. Thank you.

Denys Vasyliev   38:46
Yeah. Thank you. Thank you. Thank you.

Anil Kumar Balachandra   38:48
Thank you.

Denys Vasyliev   38:51
Yeah, thank you, Hamza, for this brilliant idea. Thank you.

Ankit Nigam   38:53
Okay.

Hamza Bouhelal   38:54
Yeah, yeah, made a lot of them.

Speaker 1   38:56
Thank you, Hamza, for being a bridge. Have a great day ahead. See you. Bye. Bye.

Ankit Nigam   38:56
Thanks.

Denys Vasyliev   38:56
You know, you knew this, yeah, yeah.

Ankit Nigam   38:58
Tan.

Hamza Bouhelal   38:58
Yeah, of course.

Denys Vasyliev   39:01
Yeah, bye-bye. Thank you.

Ankit Nigam   39:02
See you then, bye-bye.

Hamza Bouhelal   39:03
Thank you. Bye everyone.

Christina Farag stopped transcription
Recursive self-improvement (RSI) for AI agents-20261105_140208-Meeting Recording
November 5, 2026, 1:02PM
39m 5s

Christina Farag started transcription

Denys Vasyliev   0:04
And the real example how we use it, give you some overview of the system itself and bring you some kind of ideas, you know, because of today in the agentic era,
For QA, is the really important to start dig?
Deep in in all related authentic stuff, and it's not just the observability.
or not just there to trace what agents did in a one second because of it's not a scalable because of.
Agents, it's not something like microservice, because of we in the neuron, for example, we spend...
years with the limited scope of microservices. In the agentic era, today it can be 1 agent, tomorrow 100, and day after tomorrow 10 thousands. So that's why the flow to evaluate.
The agent before it's running the.
It's not, again, it's not a microservice. It's agent, not deterministic. So that's why you should evaluate it continuously. And this evaluation should be useful because of, again, as it traces, for example, we can emit a million traces, but in case of no one use it,
is just the nothing. We pay for nothing. So that's why we talk today, we will talk about the feedback loop. So backward loop that we can reuse to make it as much as possible.
Automatic way, so...
Today we talk about the Ego. This is the part of the triage system, but this is the separate independent project. It's already open sourced. So, and we, in the triage, we already use it. So what's the main focus of this system?
is to continuous evaluation, recursive self-improvement, and self-correction loop for the agents. So first, continuous evaluation, we build some system that agents run and send the
standard telemetry by hotel to us. We can evaluate everything, what's happened with the agents in real time with the samplers.
The second one, we build some kind of verdict and proposal to change because if in case of the evaluation score is low.
It's not something that humans should, or QA, for example, should just back to the dev. Okay, so there is a low numbers, you should improve and that's it. So this is the wrong way because it's never happened. So that's why.
We should, in case of the low numbers, we should determine what was wrong. We should.
Build the proposition to to to improve this proposition can be read.
themselves to understand what I did wrong because of I got the task, I did the, I don't know, I spent 100,000 of tokens and my result is wrong. Human not happy with the, so what is the problem?
So, we can give them the way to for some self-analysis and to correct themselves in real time, and this correction is the something we can build the loop.
where the human can just observe and correct this loop instead of to be a part of this loop and a bit a blocker or bottleneck of this loop. Because if again, for 1000 agents, there is no chance to any team
to intercept everything and correct something and whatever. So that's why I have built this system. And the main thing is, again, activity. So what's exactly going on. So without any intervention, so you just observe. So it can be used by
monitoring team, developers, and everything, if everything fine, just on top of this, the usage, the cost, because we can have a spike, and we already discussed Hamza with you with this system, I already catch the certain.
bugs in the agents with the dead loops and whatever because of this spike of usage of the of the activity and whatever this you immediately notice that something wrong. So you can in real time you can stop the second because of in case we run the agent as a black box.
You, you will bring it will bring you the problems with the cost, with the with the certain calls, and probably with the security, so that's why we should have this gate.
The continuous evaluation, this is the something we, again, we have a list of activities, all these activities.
has the span. Span is for the tracing. So what we can do, we can sampling the spans, for example, this voice session, this agent, and that one, and evaluate it in real time with the...
LLM as a judge or decision model as a judge. I will show you in a few minutes. So, and it will be the scoring of the evaluation list. And after, we can bring on top of this the self-correction by the agent.
Okay.
So this is the something I will show you. There is a specification. Let me give you a bit schema how it works. It's nothing that you should dig dive, but...
to understand. So we have some kind of senders. This is the source. It can be agents, it can be some kind of IDs, or it can be just the source file for any telemetry system. So we are.
open with the protocol. So our main protocol is the OTLP. This is the hotel defined protocol. This is the standard. So we have a senders, we have ingest.
Next, we have certain store storage here. Storage is for historical data, and also we should be focusing on it because of probably some kind of sensitive information can be there and whatever, so that's why we're focusing to.
To make it securely, so to store this agents, let's say, session securely for the certain period of time, so there is there is some kind of retention mechanism should be done. The main loop is the evaluation, so we have a...
Online evaluation, this is the again sample score and detect, so we give the we bring the sample, we we can compare it with the some kind of golden set that this golden set can be predefined.
by human or even agent with the self-reflection can build for themselves also the golden set. So because of, again, this is the should be a loop.
And we have a diagnosis, we have a correction, verification, and also we propose any interface to interact with the system. It can be web UI, I will show you MCP, or it can be like a...
Probably the MCP is the most for agent to agent and web UI and rest for anything you can build on top. For sure, there is a skill because of the complex system is the better to manage with your own agent.
and we provide the skill and so your agent can just use the system and give you results. Because of to deep dive with the tool for the team, it can be time consuming.
Yeah.
I will skip this stuff. Yeah, this is the multi-tenant system. So it can be per team, it can be per agents, it can be per department or something. So there is a support.
operation, there is a isolation. So because of we should again, because of agents can work with the sensitive data or something. So that's why we should control this accessibility level. What's next?
How the evaluation?
works. So we work with the session because of what is the agent? Agent is the harness plus model. So what is the harness? Harness and everything that not model. But the main point of agent is to...
spin up the process. This process is the something that we have a task, we have a loop, and we have a model. So this process called the model, model called the tools and everything. So we have this interaction and this interaction from the start to the end. This is the session.
So we work with the session. In case of the, for example, let me show you the UI here.
Oh.
For example, we have at the moment for all, it's about 18,000 of sessions. So this session is the something, for example, let me Gemini.
Gemini session. So what is the Gemini session? Is the, for example, for the for the Saturn, yeah, this is the term.
This is the something user ask and something that agents answer. So the session has the dates, they have a token in, token out, and how many seconds it cost. Yeah. So we can estimate on it everything we want.
Also, we have a we have a pure telemetry here. You can see this is the hotel stack native with the Gen. AI.
Semantic.
And you can instrument it with any metric you would like to have to evaluate. So this is the session, how the session work. So and next we run something based on this session to evaluate.
Is it good? Is it not? Is A hallucination, is a security risk, or this is the two trajectory wrong or something? So, ego.
propose the set and predefine it.
evaluation sets and it's not limited, so you probably want to extend it with your own, but predefine it is something that we use the continuously automatic. So the evaluation set can be, I don't know, we can use the rubric.
We can use the trajectory, so how a model choose the right tool to run.
response is a match or it's not. The quality of the, for example, model stay in the same topic and not hallucinated or not the red hearing. So for, I don't know, to lose the, to lose the follow.
So is it safe or there is some kind of hallucination on everything? So is it able to multi-run? Because for example, with the second session, it can be...
10s of the terms because of model can run different tools and everything. So we should evaluate how it's going because of, again, it can spend 50-50 tool call and give you low level low.
level results, but you spend, you spend the time, you spend the tokens and whatever, so you should evaluate this stuff. And we use also the Jeff style. So this is the decision model. Because of a lemon charge, this is the one thing. So we can.
run the reasoning model to evaluate the session. And also we can use decision model. Decision model is the fast chip and it give you the score. So is it okay or not? Is it business site or this is the game site?
So, such things, so we can use that, yeah, yeah, Ankit.

Ankit Nigam   15:27
Dimitri, thanks. Dimitri, I have a, Denys, sorry, I have a question here. If I want to relate you to the real world example, like we are from the quality engineering team, we have our own agents. You have already seen that STLC cycle that we people have created. We also have not this triage, but another triage that fix our.
bugs, for example, that occurs in the cycle. So if I want to relate it to that, the complete end to end of quality engineering, where it fits in for us and how it is giving a benefit there. If you can just a little bit show with an, tell us with that example, it would be easy for us to comprehend that, okay.
This is the real world use for us.

Denys Vasyliev   16:09
Yeah, exactly. Yeah. So as a QA team, I can ask you, so I have a triage. Yeah, this is the system that use it in the company and whatever. I would like to QA process here. So, and triage is the something, let me show you.
For example, this is the number of processes. This is the multi-agentic system, and it's called a lot processes under the hood. Every second, any schedule and whatever. And also,
It use the agents that always on, and they they run something, so, and this is the question to QA: how you can how you can test it, how you can give me the, I don't know, proposition or certain level.
to score the level of this is okay or not, it works or not. So this is exactly the problem.
How you can solve this? So first you need something to evaluate or trace the agents. And probably you want to make it continuously because of this is the live system. The agent works.
24 7, the usage, you can see the difference, the difference loops, they spent a different number of money and tokens. So this is the something you would like to evaluate. And that's why.
When I ask you to, can you, can you give me the, you know, QA results about the triage, you should do something. Probably you have, I don't know, traditional stuff, some kind of...
Grafana graphics on everything and whatever, but this is the single snapshot only. The thing you would like to use here, again, should be continuously. So the same as your synthetic test, for example, against the neuron, but you know, you have a scheduler, yeah, so.
So you have a, for example, stable environment and you have some kind of test windows to you run the, I don't know, synthetic test, probably you want to have the same.
for the agents, but the traditional way is a bit different from the agentic. Because of agent always on, it's do something not deterministic. So you cannot adjust the synthetic it because of you, you will get probably the same each time, but it's not working for the non-deterministic.
Agents, you know, so this is the this is the way, so you got, for example, we have a charts here, so you can you can you can work for, for example, give me the...
So, and the system will will answer something, you know, I can I can ask something else, and it's immediately immediately here you can see this is the chart, this is the my my question, and this is the which.
To its call and everything, you should.
have ability to test this request, this answer to this request is the correct or not. Because if I am as a SRE, for example, I rely on it. So the market publishing is a problem and explore pipe downtime persist on def and stable. Is it true or not?
So, that's why I needed this core, you know, and near the synthetic test, nothing can help you here because of this is the real-time information and real-time data, and...
Agent use the memory, so we have a certain points with the, let's say, potential problem, because if memory can be poisoning, the tool goal can be wrong, the hallucination of model itself can give me the some kind of...
results, you know, or even it can be compromised or something. So this is the why.
Probably we would like to initiate this discussion to extend QA practice with the agentic evaluation.

Hamza Bouhelal   21:13
Yeah.

Denys Vasyliev   21:14
Yeah, so...

Hamza Bouhelal   21:17
Maybe just for me to add on that, so some use cases which you might relate to a bit better, because I'm not sure how much familiar you are with Triage, but you don't need to stick to this example. You can think of other solutions available right now within Neuron, like Ask Archer or...
Optics, I believe that's how it's called. So these are our solutions which are client facing, which have a higher impact when it comes to security impact, when it comes to quality. And the benefit from having such an integration on top of those solutions is you're not testing at build time, you're testing at run time, and you're not testing only with.

Denys Vasyliev   21:37
Yeah.

Hamza Bouhelal   21:58
your own golden data set. You're also building golden data set from user queries, which you have noticed have gone bad in the past. So you might think of scenarios during development, but at runtime, user might try to work with your system in different ways. And this is where such a solution would, I mean, it keeps gathering the traces for everything that happens in the application.
and it runs evaluation on, it basically will sample those traces and run evaluation on what it thinks is relevant and provide you real-time value for user queries or actual things that happen in production and not during build time.

Ankit Nigam   22:41
So let's take an example of Ask Author or maybe Optic. So they are the client-facing applications. And let's take an example. As a consumer, I am quoting something and asking it as a chatbot. At the background, it's keep on capturing all the results. When I say results,
it's been all the way that the query been fractured into small chunks and then how the query been called upon to the system. It keep on retrieving all those information. And in case it finds some anomaly there, some difference, how it is judged that.
So you have one model working in parallel to another model just to cross evaluate it or how it is overall?

Denys Vasyliev   23:31
Yeah, so here, that's we mentioned the golden set. So we have a certain, for example, the optics or triage or something, they are focusing on something, not in just in general. It's not a ChatGPT, give me something here, the image or here, the business analysis. So we have a scope.

Ankit Nigam   23:47
Mhm.

Denys Vasyliev   23:53
In this scope, the professional, the human, can define what of the...
golden set for this question. For example, give me the, I don't know, prediction of the certain neuron services for the next week or something. So the golden set should be include at least so the right trajectory of the tool calling
So it not should be called the web search, it should call the exactly the, for example, the logs of the application. This is the sample example, you know. And the next, when we get the data, we not analyze the data, we analyze the model answer.
O, in case of the model.
Analyze the or summarize the request from database.
We can, we can evaluate the level, for example, for a currency or hallucination, because of, for example, model have no find the answer, but it's still answer to user with the hallucination numbers.
We should trick this, we should notice this, and we should flag this before it's, you know.
Affect the affect the user, so that's why it's like an umbrella on the what's going on between the between the model and the user. So, again, we are not evaluating the data from the database, we evaluate model.
That understand understood this data and give the reply to the to the customer, so we in the in the middle here and another model that in the charge here they can provide you the evaluation of.
the golden set against the real-time data. So it's aligned or not? Is polite or not? Is hallucination or not? Is it correct? And in case of correct, what is the score of this correction? You know?

Speaker 1   26:15
Yeah.

Denys Vasyliev   26:16
So, it's not like a yes or not is more tricky, you know.

Ankit Nigam   26:16
Mhm.

Speaker 1   26:17
Oh, sorry.

Ankit Nigam   26:22
I got it, I got it, I got it. So it gives its own inferences out of the interaction rather than just giving you some binary output.

Denys Vasyliev   26:30
Absolutely. Here you can see, for example, probably let me show you what is the...
Yeah, you can see it. So this one model, they understand that no, you fail because of the score is low. This for the rubric, you can see that's fine, but this is the proposed action. So because of it's trying to...
to evaluate, but it's didn't propose any actions on this response and something. So this is the semantic, you know, semantic verdict is more smart than just yes and no, you know.

Speaker 1   27:19
Okay, let me summarize this and map to maybe what we have Ankit. So first to validate our understanding and then make sure that this is the same strategy we follow. So let's say in the MCP you created for GTA for our generic framework, right?

Ankit Nigam   27:19
Mm.

Speaker 1   27:38
So.
When we adopted this and when we asked teams to start using, okay, it has a specific scope, which is basically creating automation out of feature files or out of manual test case or whatever. And based on the architecture we have in our framework, our assessment or our strategy on evaluating it.
because it's not deterministic. It's basically getting a feedback from multiple feature teams to see how accurate the automation was created, if it's mapped to the functions and architecture we are using or not, if it's how much token was consumed by creating, let's say, 10 automation scenarios or whatever.
and overall acceptance of the MCP. If maybe we have other checks we are doing, but within the scope of this MCP we created. So this is kind of a strategy we have.
but we do this manually. So we get this feedback from multiple people, multiple teams, and we try to adjust based on the feedback we get and based on the coverage. So for example, it's going well, but maybe if there is no explicit function map, so it will not automate it in the right way or whatever.
So this what we do, this is a very small scope and it's something that we still can manage manually. But by that time, we have like multiple solutions, agentic based and multiple agents working together, it will be hard to manually get this kind of information and each
solution will have a different golden set. So one solution will focus on the consumption maybe more, another solution will focus on quality and accuracy or whatever, or maybe all but in a different kind of priorities. Okay, so this tool is great to help us automate the evaluation.
of the agentic workflows we have. But I have actually, if this is aligned with, so what I explained right now, Denys, do you think this is aligned with what you are working? Great. Okay, so I have some questions to you. First one.

Denys Vasyliev   29:52
Absolutely. Yeah, yeah, absolutely.

Speaker 1   29:59
where we are in terms of this solution, like it's already published, it's POC, it's in which phase we are currently. So this is the first one. Maybe I will ask the other questions after.

Denys Vasyliev   30:14
Yeah, so it's already on our environments. We onboarding our existing agents on it, and we still on the developing for such cases you described. So in case we would like to extend, improve or something, so we are open on it. So it's already in
In in the usage, and we tested each day more and more because of we have a certain agents already running, so, and Symbia Rack is the second in the queue at the moment to to be onboarded, yeah.

Speaker 1   30:54
Right, okay, great. But you still have kind of roadmap, you still have features to add to this solution. Like, okay, okay, another question is how we are testing the solution itself. Are we using like, like self-testing? Is the solution manually automated?

Denys Vasyliev   31:00
Yeah.

Speaker 1   31:16
long-term as well. So is there a strategy for that?

Denys Vasyliev   31:18
Yeah.
Yeah, who monitored monitoring and who tested the tested solutions? Yeah, this is the great question. Yeah, exactly. So, and this is the why we're working. For example, I'm working on the triage, so Hamza working for the Symbia rack. We know what to expect from the system.
And when we use the some tools and we can see the some kind of numbers they produced, we can evaluate it. So at the moment, human in the loop here. So we test it as a developers day-to-day, all this results. Yeah.

Speaker 1   31:54
Okay, but it's mainly we are manually tracking some metrics. We don't have automation. We are not automating the testing process for this solution currently, right? Okay.

Denys Vasyliev   32:03
I have automated process and I can explain. So we have a certain agents, let's say, call it clients. We have an ego that it's evaluate these clients. And here I have my automated agents that knows client and knows the ego.

Speaker 1   32:07
Mahesh.

Denys Vasyliev   32:24
and give me the test results of both of them. So I work in here, you know, out of this situation. So yeah.

Speaker 1   32:31
Utku.
Okay, great. Another question, so we expect the human in the loop, as you mentioned. So here in the process, like how we set it up, if we are testing any agentic solution here in Ego, like when human come in place, like after checking the logs or what?

Denys Vasyliev   32:54
You can see here, so there is a result you can, you can, you can add nodes, you can score it, and after we can, so this is the human in the loop in this course.

Speaker 1   32:54
OKOK, rating.
Okay, yeah, I see. Okay. And sorry, I had another question. Oh, okay. And here, as I can see, mainly this pass or fail, it's based on kind of confidence level or what is this rate, which is 0.21, it's like confidence level or what exactly?

Denys Vasyliev   33:26
Yeah, so we have a we have a certain certain configuration, so what is the threshold pass? What is the what is the our trajectory match and whatever, so you can, it's not a strictly predefined it, you can customize it, yeah, it depends of.

Speaker 1   33:42
Okay, customizable.

Denys Vasyliev   33:47
which model you use as a charge because of this is it can be frontier model, it can be low model and whatever. And next you determinate what kind of thresholds for you for exactly this project, this project, product and everything. So yeah.

Speaker 1   34:04
Okay, if I will test or try this solution, should I use my own tokens or is there something that I can use differently?

Denys Vasyliev   34:13
Now, now what we proposed, we use the symbol as a service, so you just point your service to the this solution and we supply you with the with the tokens and whatever. Next, in case of you would like to

Speaker 1   34:18
Mhm.
Mhm.
Perfect.

Denys Vasyliev   34:32
built on top, build the similar or adopt this and whatever, we can move it to your site or even if you sell for the dev teams this as a product, as a service, we can

Speaker 1   34:46
Mhm.

Denys Vasyliev   34:51
configure it through the team will spend their own project budget to evaluate their own product, but you will manage the service itself. So there is a couple of stuff we can use for budgeting.

Speaker 1   34:59
Lyrics.
Okay, great. Sorry, just out of curiosity, when did you start working on this solution?

Denys Vasyliev   35:16
couple of months. So the triage is about 9 months and this one is about, I don't know, four months or something.

Speaker 1   35:20
Mhm.
Okay, perfect. Okay, this is a very helpful one because we always thought of a strategy, how to test agent workflows, but not actual service or tool. So definitely this is something very empowering, especially if we tried it out and it's working on multiple use cases. So very
Excited to try it out with the team and definitely give you feedback, but also use it in our solutions.

Denys Vasyliev   35:53
Yeah, absolutely. This is the, it will be absolutely great because if you are like a professional team that you know how to do this and you can, your feedback, it's really welcome because we can improve everything you need. So it's not something like
you know, there is a solution, you can use it or not. So you can contribute on this solution. So I'm already pushing it in the open source, so we can do whatever you need for you.

Speaker 1   36:23
Okay.
And last thing, if this is something possible, if you can share with us also the roadmap, so we anticipate what is coming, like, or changes that will happen to the solution. But for now, I don't have a specific date when we can have it tried out or tested, but we'll check.
and feedback you or Hamza once we have a solid answer for that.
But really great effort. Thanks a lot for thinking of it and making this kind of solution.

Ankit Nigam   36:58
Yeah.

Denys Vasyliev   37:02
Yeah, thank you. Thank you. And yeah, we expecting you, you will back to your ideas because of you are the targets audience of for this one. Yeah, and we will appreciate for you for you. Yeah.

Ankit Nigam   37:18
And Denys, how if you want to use it before we close the call, so do we have any documentation to follow if you want to integrate with our services or we have to take a help of Symbio team?

Denys Vasyliev   37:28
Yeah, we have a specification, so everything here, so, and yeah, I can bring you bring up you the dedicated instance and you can do whatever you want.

Ankit Nigam   37:42
Perfect. So if you want to integrate, the next step is you will spin up a new instance for us, and then we can go ahead and integrate our agents, all the agents and service MCPs that we have to it with, and we can keep on monitoring and see how much beneficial it is. Yeah. Yeah, yeah, yeah.

Speaker 1   37:57
We can start with just one agent or one solution. Yeah, okay.

Denys Vasyliev   38:01
For sure. This is the plan instrumentation for your framework. We support different frameworks. So I supply you with the token, and you can just put this token to your sender, let's say.

Ankit Nigam   38:02
Yeah.

Denys Vasyliev   38:20
Instrumentation of OTLP, and that's it, so it's it starts working immediately and you get the numbers and next the the the main game started, so you tweak the golden sets, the parameters, and you ask for improve something and and and so on.

Ankit Nigam   38:41
Great, sounds good. Yeah, perfect. Thank you so much, Denys.

Speaker 1   38:46
Thanks a lot for your time and sharing this and we'll be following up and updating you. Thank you.

Denys Vasyliev   38:46
Yeah. Thank you. Thank you. Thank you.

Anil Kumar Balachandra   38:48
Thank you.

Denys Vasyliev   38:51
Yeah, thank you, Hamza, for this brilliant idea. Thank you.

Ankit Nigam   38:53
Okay.

Hamza Bouhelal   38:54
Yeah, yeah, made a lot of them.

Speaker 1   38:56
Thank you, Hamza, for being a bridge. Have a great day ahead. See you. Bye. Bye.

Ankit Nigam   38:56
Thanks.

Denys Vasyliev   38:56
You know, you knew this, yeah, yeah.

Ankit Nigam   38:58
Tan.

Hamza Bouhelal   38:58
Yeah, of course.

Denys Vasyliev   39:01
Yeah, bye-bye. Thank you.

Ankit Nigam   39:02
See you then, bye-bye.

Hamza Bouhelal   39:03
Thank you. Bye everyone.

Christina Farag stopped transcription
