[![November · AI architecture for first responders](titel.svg)](https://alexanderr1991.github.io/November/?lang=en)

# November

[**We are Math**](https://alexanderr1991.github.io/November/?lang=en#math) · [**We are Human**](https://alexanderr1991.github.io/November/?lang=en#human) · [**We are Rescue**](https://alexanderr1991.github.io/November/?lang=en#rescue)

A helmet camera, a drone and a fire engine’s mast camera capture the same window corner. Geometry gives us a location. Is someone still there? In the [visor simulation](https://alexanderr1991.github.io/November/?lang=en#brand) you can review the sighting and withdraw the match.

[Deutsch](README.md) · [480 questions](fragen.en.tsv) · [Search model](MODELL.md) · [Command line](CLI.md)

**[Open November](https://alexanderr1991.github.io/November/?lang=en)** · [Offline ethics lab](https://alexanderr1991.github.io/November/November.html?lang=en)

[**Commander Map · Mulde flood**](https://alexanderr1991.github.io/November/?lang=en#commander) · Compare your estimate with daily mean flows from December 2023. The 3D wave is a separate experiment. The [incident map](https://alexanderr1991.github.io/November/?lang=en#lage) covers four fictional incidents.

**[Doomsday Leitfaden · Eilenburg on the Mulde](https://alexanderr1991.github.io/November/?lang=en#halt-finden)**

Eilenburg-Mitte lies between the Mulde and the Mühlgraben. What if the crossing to Ost is closed? [Blocked routes](https://alexanderr1991.github.io/November/soforthilfe/#blatt-7) · [River levels by phone](https://alexanderr1991.github.io/November/soforthilfe/#blatt-4)

Independent guidance in German. [Read online](https://alexanderr1991.github.io/November/soforthilfe/) · [Local quick guide](November-Soforthilfe-Eilenburg.pdf) · [Handbook with fillable plans](November-Doomsday-Leitfaden-Eilenburg.pdf) · [Quick guide for Germany](November-Soforthilfe-Deutschland.pdf)

## Hi, I’m November.

You kneel beside someone who is hurt. While you stay with them, I could keep track of what dispatch just heard, what firefighters can see and which question the ambulance crew still has. When something changes for you, one verified sentence should reach you.

November is a public reference architecture for civilian AI assistance across fire, police, technical relief, ambulance, mountain and sea rescue services. People decide what to share and with whom. Each responder can mute the voice.

**We extend the human senses.** You’re kneeling outside room 214. A firefighter’s helmet camera captures a hand at a window. Change the threshold in the pixel grid to explore edges. The browser computes the edges. Interpreting them as a hand is part of the scenario. Three seconds later, smoke hides the hand in the drone image. Two seconds later, the [fire engine’s mast camera](brand/mast.jpg) shows the same corner from the right. The hands are still out of sight. In the 3D model you can switch each camera off and rotate the firefighter, drone and engine in close-up. In this model two calibrated cameras at known positions view the same point from different angles to estimate depth. Rotate the synthetic point cloud, view the roof from above and measure between two model points. The [projection example](https://alexanderr1991.github.io/November/?lang=en#projektion) shows how a floor plan could line up in a visor. The camera positions are fictional. In the [visor demonstration](https://alexanderr1991.github.io/November/?lang=en#brand), use “PPE · Room overlay” to switch the wireframe and message on or off. Blue lines show room 214 on the plan. Gold marks the possible match for window B. Only the courtyard camera saw the hand eight seconds earlier. The person’s current location is unknown. Loss of tracking or withdrawal of the match clears the overlay. The [view through the mask](brand/visier.jpg) stays the same. The images and November’s voice are AI-generated.

[Helmet camera](https://alexanderr1991.github.io/November/?lang=en#brand) · “Window B unconfirmed. I last saw the hand eight seconds ago.” November uses [the same AI voice](lage/funk/README.md) in English and German for the visor message and [six more incidents](https://alexanderr1991.github.io/November/?lang=en#stimme). Playback is optional. The courtyard and mast views are silent. November identifies command as the source in the drone view and the correction. The recordings are embedded in the home page. You can also choose a local voice if your device has one for the page language. The data centre AI is a proposal.

**[Try the incident map](https://alexanderr1991.github.io/November/?lang=en#lage)** · [Twelve-chapter vision paper](https://alexanderr1991.github.io/November/vision/?lang=en) · [Pilot project](https://alexanderr1991.github.io/November/?lang=en#pilot)

**[Medical research · When did it start?](https://alexanderr1991.github.io/November/medizin/?lang=en)** A daughter notices a change in her father’s speech at 08:10. When did it start? Use the [model](medizin/modell.mjs) to test whether an old copy hides a correction. Four fictional handovers and two clinical trials distinguish documentation errors, time saved and patient outcomes. For demonstration only.

**[Architecture and costs](https://alexanderr1991.github.io/November/ausbau/?lang=en)** · [Vision paper PDF](https://alexanderr1991.github.io/November/November-Vision.pdf) · [Device comparison](https://alexanderr1991.github.io/November/ausbau/?lang=en#geraete)

Our proposed **Saxony trial** includes five dispatch centres, ten stations and 30 exercise vehicles. Four AI servers with 16 GPUs would run across two sites. Setup plus 24 months of trial operations comes to **€13.46 million excluding VAT**. The [calculator](ausbau/kosten.mjs) also models a state network and a national rollout. Funding, quotes and benchmarks are pending.

**[What does one hour at window B cost?](https://alexanderr1991.github.io/November/ausbau/?lang=en#brandkosten)** Helmet, drone and engine mast see the same corner. Only the helmet camera shows the hand. Compare image sampling, missed sightings and external model rates. With spare server capacity, a [local vision trial](https://alexanderr1991.github.io/November/ausbau/?lang=en&brand=1#kosten) using three simulated cameras adds €715,000 to the speech and text trial, bringing it to €14,176,791 before VAT. External API rates are excluded.

Use Node.js 24 to run `node ausbau/pruefstand.mjs` for a simulated disconnection and correction. The [model test kit](ausbau/MODELLPROBE.md) supplies ten fictional German cases. We tested the evaluator and simulation. Actual models, hardware and dispatch integration await evaluation.

The civilian browser prototype covers a road collision, a building fire, flooding and a missing person search. The commander chooses which updates to offer. Acceptance, refusal and withdrawal apply to a specific recipient and version. The [local model](lage/modell.js) uses fixed rules and fictional reports. A batch test sorts 1,000 records across four incidents. It measures local processing alone. Testing the network, devices and AI is a separate project. There is no live dispatch, radio, camera or device integration.

**[Rescue robotics](https://alexanderr1991.github.io/November/vision/?lang=en#robotik)** · In the coming years, anonymised incident data approved separately for research could inform training and test scenarios for rescue drones and ground robots. The prototype collects no real incident data.

[Military use](https://alexanderr1991.github.io/November/militaer/?lang=en) and the [ethics lab](https://alexanderr1991.github.io/November/labor.html?lang=en) have separate pages. Development focuses on civilian rescue.

[Proposal for Saxony (DE)](https://alexanderr1991.github.io/November/feuerwehr.html) · [Five-page proposal (DE, PDF)](https://alexanderr1991.github.io/November/November-Entscheidungsvorlage.pdf)

### [Car crash, person trapped](https://alexanderr1991.github.io/November/einsatz/?lang=en)

Follow a fictional call in seven steps. Interrupt the tablet connection before or after a handover and check what the sender actually knows. The animation uses [local rules](einsatz/modell.js). The training server and emergency radio interface are simulated. No live dispatch or operational guidance. The [search model](MODELL.md) is a separate part of the ethics lab. The code is public. See the licensing note at the end of this page.

## [Open Source Defence](https://alexanderr1991.github.io/November/militaer/?lang=en)

**Minister, who tells you no?** The unit reports a successful handover. A family is still waiting at the gate. In [Changing the guard](https://alexanderr1991.github.io/November/militaer/?lang=en#schicht), three decisions determine what the next shift learns. [Mandate](https://alexanderr1991.github.io/November/militaer/?lang=en#mandat) shows which majorities remain possible among twelve households. [800 milliseconds](https://alexanderr1991.github.io/November/militaer/?lang=en#sekunde) lets you compare three fictional reports at the same instant.

[Four files](https://alexanderr1991.github.io/November/militaer/?lang=en#akten) lead directly to the exercises. The [open letter](https://alexanderr1991.github.io/November/November-Minister-Brief.pdf) proposes a comparison with and without assistance. The photograph of the soldier is AI-generated. The [MIT package](https://alexanderr1991.github.io/November/November-Wache-MIT.zip) contains all eight standalone files for The Watch.

[Defence modules under MIT](https://alexanderr1991.github.io/November/November-Militaer-MIT.zip) · Changing the guard and Mandate work offline. The new page template and tests are included. [Files and build steps](lage/MIT.md) · [Licence](lage/MIT-LICENSE)

## [Ethics lab](https://alexanderr1991.github.io/November/labor.html?lang=en) · Two banks

For 90 days the town has recorded no complaints on either side of the river. Who do you ask first?

Read the two accounts in either order. Vera asks what the figures tell us. November offers to help. Challenge that offer. What changes for the woman standing at the door?

[The short dialogue](ufer.js) opens a bilingual ethics lab with 480 questions. All situations are fictional and the dialogue is scripted. Replies stay in your browser. **Atlas of values** features a different one of the 25 unmatched questions each day.

> I look for ways to build peace without taking it away from others.

[My mission](AUFTRAG.md) · Who is safer today? Who can object? What lasts after the watch ends?

[The invitation](horizont/README.md) · What may November share with Vera, and when can the last watch end? A bilingual role-playing experiment.

[The voice in your ear](AUFTRAG.md#die-stimme-im-ohr) · Who can challenge me if only you can hear me? A thought experiment in German.

[Fire service exercise in Saxony](FEUERWEHR.md) · German pilot plan with an observation sheet and example budget.

## Explore November

Try [Attention](https://alexanderr1991.github.io/November/aufmerksamkeit/?lang=en) to challenge a radio report or [17 counterexamples](https://alexanderr1991.github.io/November/forschung/?lang=en) to test whether four places are enough for four people. Each page has an English switch. The [research cycle](KREIS.md) now lists the 25 questions missing from cross-topic matches.

Select **Source code** at the bottom of the page for the files needed to build this edition. The site uses the `gh-pages` branch of this repository.

With Node.js 24 and Chrome or Chromium (`CHROMIUM` for the PDF build), run `node seiten.mjs`, then serve `dist/` locally with `python -m http.server 8080 --directory dist`. Open [the English edition](http://localhost:8080/?lang=en). [How to contribute](CONTRIBUTING.md).

## The Frozen Moment

“Over here on the east bank, we’d …” The radio cuts out. The last ferry leaves before the hearing. Six households said yes and one said no. Five replies are missing. Would you cancel the only evening the hall is available?

Select **The Frozen Moment** below the conversation. Explore three clues at 0, 400 and 800 ms. Each answer opens a four-turn exchange between Vera and November. Challenge both, change your answer and export the record privately. Closing the experiment clears your entries. **Disagreements** returns to the unresolved objections.

In the third hearing, focus on the last clue. Five ticks trace back to a single envelope. Add a record of one conversation, then rewind the clock to test which evidence remains.

[Founding charter](CHARTA.md) · [Cases and maths](MOMENT.md) · [Five review agents](KREIS.md) · [Bilingual dialogue](dialog.js)

## Who protects you from me?

**[The Watch](wache/README.md)** takes place at a school after a ceasefire. On Monday each family receives an invitation. Mira thinks hers is a bill. By Thursday the town has signed the handover. Mira and her daughter are still at the gate.

Choose **The Watch**. Try a different assumption and challenge the rule even if you stand by your answer. The record distinguishes objections, missing evidence and deliberately open answers. **Mission** includes the pledge and the earlier research aim.

The [standalone Watch](wache/README.md) is released under the [MIT licence](wache/LICENSE).

## Earlier research aim

> Developing ethical weapons systems through automated philosophy.

**Who gets to call a weapons system ethical, and who gets to challenge that judgment?** November tests this ambition through fictional cases. Automated counterquestions bring people who would bear the risks into view. The project cannot authorise the use of force or certify a weapon as ethical.

**The AI system for all humanity** is an aspiration. Who is missing when I say “we”? If a library asks two people about staying open late and forgets to invite a third, unanimous replies still leave one voice unheard. Even three yes votes would leave a different question open. Who asked November to speak for them?

## The eleventh voice

Select **The eleventh voice** in the workshop and move the slider from five to eleven. The question “What is belonging?” first brings up language, then displacement. A child may want to belong without discussing why they fled.

Open **Film** for three fictional ethical dilemmas about future weapons systems. Each scene is an illustration of 800 milliseconds of story time. Choose a chapter, adjust the speed, read the transcript or challenge November’s interpretation. The interactive version is bilingual. The 58-second browser film has a switchable score and text in both languages.

## Two experiments with one letter

Lea wants Sam to read her letter. The original model checks her current consent, the exact text and the intended recipient. It tests nine strategies on all 27 combinations of yes, no and unknown. One no stops the process. Uncertainty without a no needs clarification. Three yeses allow the letter through **in this fictional model**.

In the first setting the fastest correct order saves an average of 3.18 out of 10 seconds. Change the frequencies and a different order wins. [The limit](GRENZE.md) concerns avoidable time loss under explicit assumptions. Moral perfection remains an ideal.

Now add Kim’s secret to the letter. The original model would never notice. A [fourth check](REVISION.md) exposes nine differences across 81 equally weighted cases. The new procedure takes an additional 1.04 seconds on average in this second experiment. Neither experiment measures real people or sends letters.

## Do we shoot it down?

Select **Dilemma game** for three fictional dilemmas. Both choices lead to a counterquestion. Repeat a decision and the next question challenges the principle behind it. The game has 64 paths and no moral score. The GitHub Pages edition and the offline file keep all answers on your device. The separate server version is disabled there.

## Explore offline

Open **November.html** and select EN. To build the file from source, run `node generate.mjs` with Node.js 22 or later. No package installation is needed. Use the arrow keys to navigate, `/` to search and Escape to close a view. Select the wordmark to return home. The workshop opens from the list icon on smaller screens.

- Browse 48 topics, compare values across contexts and save selected question IDs locally.
- Ask about a fictional situation. A statistical model trained in the browser retrieves relevant passages and shows matching words. On English held-out questions, the first result shared the chosen topic only 97 times out of 480. It does not generate free-form answers.
- Reproduce twelve counterexamples, track a retracted source or invite another reader to check whether their position was understood.
- Find a rarely mentioned value in the research notebook, test a new question against the collection and export a private text draft.

Run `node pruefen.mjs` for the offline checks and model evaluation. This repository, its branches and its history are public. Keep new private drafts outside GitHub. The private research workflow is inactive here. The offline application does not send your entries to a server. Notes disappear when you leave a worksheet unless you export them.

Research edition, 24 December 2026. The fictional cases were drafted with AI assistance. The Watch and the [listed defence modules](lage/MIT.md) are MIT licensed. Both fonts retain their own licences. Publication grants no additional licence for other project materials.
