# Ember Periscope

An atmospheric HTML5 Canvas arcade game set beneath an old foundry.

## Run

Open `index.html` in a modern browser. No build step or dependencies are required.

## Menu and controls

- Choose a descent, then select **Play**. Levels unlock in sequence; Level 3 is an extra challenge after the Anvil Chamber.
- Level 1 is a single-screen bellows-room introduction with the two-prism periscope, one safe passage, static forge obstacles, and one sentry patrol. It has no active charcoal-draft hazards.
- Level 2 unlocks when you safely reach the Level 1 exit; the unlock is saved in this browser. Complete the level to see the result screen, then use **Next Level** to enter the Anvil Chamber.
- The Anvil Chamber has a four-prism solution and a marked exit at the end of the Slag Walk. Reach it while the route is clear to unlock the Cinder Vault.
- The Cinder Vault is a final optional challenge with its own east exit on the Cinder Causeway.
- Contact with an active charcoal draft ends the run and explains the cause. Choose **Restart** to reset the current level immediately, without reloading the page.
- Level 2 is a distinct, denser forge layout with three patrols, added slag-and-press obstacles, two safe corridors, and four dangerous branches. Its four-node prism chain must be aligned in sequence to reveal the routes; select nodes with **1-4**, **Q/E**, or direct mouse interaction.
- Level 3 intensifies the patrols and shortens the charcoal-draft cycle while retaining two alternate passages.
- Advanced levels 2 and 3 run staggered warning, active, and dormant draft cycles. The HUD and in-world markers show each current's phase and countdown; route colors change with active drafts and patrol sightlines. An ignition flare gives a brief escape window before contact becomes lethal, so watch the timing and wait for a clear lane.
- The in-game HUD tracks the current objective and player condition alongside level, gravity, action count, prism angles, and hazard phases.
- Procedural Web Audio generates a quiet ambient score and cues for prism rotations, gravity shifts, route discoveries, collisions, and level completions. The persistent **Music On/Off** button and in-game **Sound On/Off** toggle control these independently.
- Follow the five-step Level 1 field guide: rotate the prisms, align the beam, verify the passage, evade the sentry, then enter the marked exit while the route is clear.
- Open **Controls** for the in-game keyboard and mouse controls.
- Move smoothly around the forge with the **Arrow keys** or **W/A/S/D**; move into the upper lane to evade red sentry cones.
- Click the floor to move toward a destination, or hold and drag to steer. A marker shows the current destination; click/drag on a prism to keep adjusting it.
- Each five gameplay actions (movement inputs, prism rotations, or bellows strokes) rotate gravity 90° clockwise through down, left, up, and right. The HUD shows the direction and action count; gravity shifts ease smoothly, nudge player movement, and move the loose iron chunks around the room.
- The room boundaries, bellows, anvil, furnace, and sentries block movement. Sentries turn away rather than walking through the player.
- Select prism stalks with **1/2** (or **1-4** in Level 2) and rotate with **Q/E**, or click and drag a stalk.
- Watch the sentries' dashed patrol rails, direction markers, and red detection cones. Sentries physically block the player, and the status display warns when you are detected or when a patrol is watching the safe passage.
- Direct the hearth beam through both prisms to reveal hidden corridors. The safe passage glows gold only when the beam is aligned and no sentry is watching it; blocked beam paths are red and dashed.
- In the forge, click **Stoke the Fire** or press **Space** to raise the heat.
- Use **Menu** to return to the title screen.

The forge backdrop and floating ember particles animate continuously.
