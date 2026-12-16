// One radio exchange per stage, followed by the final transmission.
export const transmissions={
  analog:[
    ['Sol, the beacon just went quiet. I can still see a pulse on the bench.',
     'The return lead is loose, Nia. Every time it moves, the generator loses its load.'],
    ['The pulse is steady here. At the relay it barely clears the noise.',
     'Check the bridge first. Then give the amplifier some room to swing.'],
    ['I can hear two tones. Which one belongs to the academy?',
     'The lower one. Rebuild the reference tone and filter out that whistle.'],
    ['Listen! That’s the station chime. I haven’t heard it since we lost the array.',
     'And every outpost just answered. Leave the scope running. I want to see that again.']
  ],
  control:[
    ['Pip, I asked for one metre. Why are you halfway across the hangar?',
     'I followed the motor command exactly. Nobody asked me where I ended up.'],
    ['You crossed the docking line three times. Are the brakes working?',
     'Yes, Tess. Each correction sends me past the line in the other direction.'],
    ['The cargo pod changes your balance. Let’s try the approach with it attached.',
     'Please check the delay before increasing my gain. I would like to keep the paint.'],
    ['Right on the marker. You didn’t spill a drop from the sample tray.',
     'Guardian is back on patrol. May I take the scenic route home?']
  ]
} as const
