// Additional exercises follow the original nine without changing their save IDs.
export const expansion={
 digital:[
  ['Cargo mismatch','Light CHECK when the two tag bits differ, but only while the scanner is enabled.'],
  ['Quiet channel','Accept either radio request only when the mute switch is off.'],
  ['Power selector','Route the selected battery reading to the console and warn when both sources fail.'],
  ['Sample and hold','Capture the selected antenna signal on a clock edge only if WRITE is high.'],
  ['Event prescaler','Toggle a bit on accepted events and indicate when the next event will wrap it.'],
  ['Serial mirror','Capture two successive bits and report when the two stored samples differ.'],
  ['Interlock memory','Remember a fault until reset. Inhibit the actuator on both live and stored faults.'],
  ['Two-key launch','Arm on a key sample. Fire only with a later confirmation and no live abort. Abort clears the stored key.'],
  ['Packet watchdog','Remember whether a parity mismatch occurred on both the current and preceding sample. Suppress the data during either mismatch.']
 ],
 analog:[
  ['Bench indicator','Protect a status LED and measure its voltage under reduced drive.'],
  ['MOSFET sensor switch','Control a MOSFET with gate voltage, then measure the charging voltage of the sensor capacitor.'],
  ['BJT switch','Check sink current and collector headroom on a relay driver.'],
  ['Bias divider','Reconstruct a loaded base divider for the hangar microphone.'],
  ['Hum filter','Recover the loaded RC input filter feeding the amplifier.'],
  ['Reference buffer','Connect the follower and verify the current delivered to its load.'],
  ['Rail collapse','Test a loaded reference against reduced solar voltage and ripple.'],
  ['Line coupling','Restore DC isolation and the AC passband of a two-section link.'],
  ['Emergency audio','Recover a degenerated amplifier stage and its AC output path.']
 ],
 control:[
  ['Optical tracker','Close a proportional tracking loop and check its final response.'],
  ['Valve actuator','Measure the lag of a valve driven by a ramp.'],
  ['Pulse relay','Compare a pulse command with the measured actuator position.'],
  ['Camera damping','Restore a second-order camera servo with a filtered derivative.'],
  ['Wheel slip','Reject a torque disturbance using feedback and integral action.'],
  ['Reference sweep','Rebuild a damped feedback path and measure the response to two tones.'],
  ['Recovery beacon','Suppress a delayed sensor disturbance while following a ramp.'],
  ['Payload capture','Restore velocity feedback on a loaded positioning loop.'],
  ['Berthing assist','Combine a filtered PID path and inner velocity loop under changing external force.']
 ]
} as const
export const challengeCount=(subject:string)=>subject==='network'?9:12
export function extensionIndex(chapter:number,number:number){return 3*chapter+number-10}
