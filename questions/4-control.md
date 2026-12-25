# Control Systems

## 1 · The Academy

### Tutorial practice

1. Two cascaded gains 2 and 5. Forward gain?

2. Reference 8, measured 6. Error with negative feedback?

3. Forward gain 3 and unity feedback. Output for a steady command of 8?

### 1.1 · The Autonomous Robot

Give Pip a position command and compare open and closed loops.

Set the reference to 2 m. Use feedback to stop within 0.12 m of the mark after two seconds.

**Optional bench**

Drive Pip to the mark using position feedback.

Target response at 1 s and 8 s is 0.94737 and 0.94737. Peak effort 9. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.2 · Measuring motion

Relate sensor readings to actual rover position.

Pip reports a metre of travel before leaving its cradle.

k V/m starts at 0.5 (range 0.25–3) · b V starts at 0.25 (range 0.05–0.6)

Tune Rest V to 0.2 and End V to 2.2 within ±8%.

**Optional bench**

Reconstruct the encoder scale. Compare the reference and sensor channels.

Target response at 1 s and 8 s is 1.2 and 8.2. Peak effort 8. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.3 · System models

Build a mathematical model of the wheel drive.

The wheel drive slows down when I fit the camera.

Mass kg starts at 4.5 (range 0.75–9) · Drag Ns/m starts at 1.5 (range 0.5–6)

Tune Lag s to 1.5 and Speed m/s to 3 within ±8%.

**Optional bench**

Recover wheel velocity from applied force and viscous drag.

Target response at 1 s and 8 s is 1.4597 and 2.9855. Peak effort 6. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.4 · Transfer functions

Connect input and output in the Laplace domain.

Can we predict the steering response without moving Pip?

K starts at 2 (range 1–12) · a starts at 1.5 (range 0.5–6)

Tune DC gain to 2 and G(1) to 1.3333 within ±8%.

**Optional bench**

Follow a steering step and verify its DC ratio.

Target response at 1 s and 8 s is 1.7293 and 2. Peak effort 1. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.5 · Block reduction

Simplify cascaded blocks and feedback paths.

My two cascaded amplifiers keep fighting the feedback sensor.

K starts at 4.5 (range 0.75–9) · H starts at 0.625 (range 0.125–1.5)

Tune Forward to 6 and Closed to 1.5 within ±8%.

**Optional bench**

Reduce the cascade to one closed loop. Preserve the sensor factor.

Target response at 1 s and 8 s is 1.5 and 1.5. Peak effort 0.75. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.6 · Optical tracker

Close a proportional tracking loop and check its final response.

**Required bench**

Close a proportional tracking loop and check its final response.

Target response at 1 s and 8 s is 0.62479 and 0.625. Peak effort 5. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.7 · First-order response

Measure a time constant after a command step.

The camera trigger opens before the servo settles.

A ° starts at 15 (range 7.5–90) · τ s starts at 0.375 (range 0.125–1.5)

Tune At 1 s ° to 25.94 and 90% time s to 1.1513 within ±8%.

**Optional bench**

Check the camera shutter lag at two step sizes.

Target response at 1 s and 8 s is 25.94 and 30. Peak effort 1. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.8 · Valve actuator

Measure the lag of a valve driven by a ramp.

**Required bench**

Measure the lag of a valve driven by a ramp.

Target response at 1 s and 8 s is 0.94925 and 11.4. Peak effort 6. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.9 · Pulse relay

Compare a pulse command with the measured actuator position.

**Required bench**

Compare a pulse command with the measured actuator position.

Target response at 1 s and 8 s is 0.64166 and 0.048475. Peak effort 2. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.10 · Tracking accuracy

Compare steady errors for different commands.

The rover follows a moving lamp with a constant gap.

K starts at 2.5 (range 1.25–15) · Speed m/s starts at 2.5 (range 0.5–6)

Tune Gap m to 0.4 and Lag s to 0.2 within ±8%.

**Optional bench**

Measure ramp error through a unity feedback integrator.

Target response at 1 s and 8 s is 0.80135 and 7.8. Peak effort 1. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.11 · Time-domain practical

Predict rise time and final speed on the rover.

We need to certify the drive before loading it aboard.

K starts at 4.5 (range 0.75–9) · Step A starts at 6 (range 2–24)

Tune Rise s to 0.54931 and Final speed to 6 within ±8%.

**Optional bench**

Recover feedback speed without changing the motor pole.

Target response at 1 s and 8 s is 0.73626 and 0.75. Peak effort 3. Match output and effort traces within 2.5% at 100% and 60% command.

### 1.12 · Second-order response

Relate damping to oscillation and overshoot.

Pip swings past the line on every turn.

ζ starts at 0.45 (range 0.075–0.9) · ω rad/s starts at 3.75 (range 1.25–15)

Tune Peak excess % to 37.233 and Peak time s to 0.65866 within ±8%.

**Optional bench**

Observe the first overshoot of the mount.

Target response at 1 s and 8 s is 1.0573 and 0.99999. Peak effort 1. Match output and effort traces within 2.5% at 100% and 60% command.

## 2 · Spaceship Construction

### Tutorial practice

1. A step settles at 10 after peaking at 12. Overshoot percentage?

2. Magnitude ratio 10. Gain in dB?

3. Stable unity loop with DC gain 4 and command 10. Final error?

### 2.1 · Navigation Control

Connect a heading sensor and tune steering gain on the test stand.

Connect the sensor and command 30°. Bring heading error below 3° after two seconds.

**Required bench**

Close the thruster heading loop and measure command effort.

Target response at 1 s and 8 s is 0.90908 and 0.90909. Peak effort 10. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.2 · Thruster model

Identify actuator lag from test data.

The first thruster test shows a sluggish valve.

K N/V starts at 7.5 (range 3.75–45) · τ s starts at 0.15 (range 0.05–0.6)

Tune Thrust N to 30 and Half rise s to 0.13863 within ±4%.

**Required bench**

Compare lagged thrust with the command when valve pressure oscillates.

Target response at 1 s and 8 s is 5.2849 and 3.2205. Peak effort 0.3. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.3 · Stability criteria

Check a characteristic equation with Routh–Hurwitz.

The steering stand vibrates as we increase loop gain.

b starts at 6 (range 1–12) · K starts at 7.5 (range 1.5–18)

Tune Row s¹ to 2 and Row s⁰ to 6 within ±4%.

**Required bench**

Recover a stable cubic return loop and inspect the error signal.

Target response at 1 s and 8 s is 0.44667 and 0.9545. Peak effort 6. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.4 · Root locus

Track closed-loop poles as gain changes.

The gimbal poles split when we change the motor.

a starts at 1 (range 0.5–6) · K starts at 9 (range 3–36)

Tune Pole centre to -1 and Imaginary magnitude to 3.3166 within ±4%.

**Required bench**

Reduce gimbal ringing while maintaining feedback tracking.

Target response at 1 s and 8 s is 1.3816 and 0.99984. Peak effort 12. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.5 · Frequency sweep

Measure gain and phase across frequencies.

The antenna loses amplitude during a sweep.

K starts at 3 (range 0.5–6) · τ s starts at 0.1875 (range 0.0625–0.75)

Tune Magnitude to 1.4142 and Phase ° to -45 within ±4%.

**Required bench**

Measure amplitude and phase against a second sinusoidal drive.

Target response at 1 s and 8 s is 0.3746 and -0.90934. Peak effort 1. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.6 · Bode plots

Read crossover frequency and phase margin.

The radar mount needs more phase reserve.

K starts at 2 (range 1–12) · τ s starts at 0.375 (range 0.075–0.9)

Tune Crossover rad/s to 2.9814 and Margin ° to 48.19 within ±4%.

**Required bench**

Check the integrator and lag near crossover with a sinusoidal command.

Target response at 1 s and 8 s is 0.65297 and 1.0364. Peak effort 1.2725. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.7 · Nyquist test

Inspect the loop around the critical point.

Our flexible boom passes close to the critical point.

K starts at 4.5 (range 0.75–9) · τ s starts at 1.5 (range 0.5–6)

Tune Real to -0.36 and Distance to 0.8 within ±4%.

**Required bench**

Compare a flexible boom with two repeated lag poles against a test perturbation.

Target response at 1 s and 8 s is 0.10689 and -0.28018. Peak effort 1. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.8 · Camera damping

Restore a second-order camera servo with a filtered derivative.

**Required bench**

Restore a second-order camera servo with a filtered derivative.

Target response at 1 s and 8 s is 0.82293 and 0.66774. Peak effort 82. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.9 · PID tuning

Balance proportional, integral and derivative actions.

The integrator fixes drift but the nose still bounces.

P starts at 3 (range 1.5–18) · D starts at 1.5 (range 0.5–6)

Tune s² term to 3 and Routh row to 4.6667 within ±4%.

**Required bench**

Recover the integral path and damp the steering servo with filtered derivative action.

Target response at 1 s and 8 s is 1.3218 and 1.0001. Peak effort 46. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.10 · Wheel slip

Reject a torque disturbance using feedback and integral action.

**Required bench**

Reject a torque disturbance using feedback and integral action.

Target response at 1 s and 8 s is 0.88733 and 0.99742. Peak effort 4. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.11 · Reference sweep

Rebuild a damped feedback path and measure the response to two tones.

**Required bench**

Rebuild a damped feedback path and measure the response to two tones.

Target response at 1 s and 8 s is 0.24586 and 0.8562. Peak effort 1.3225. Match output and effort traces within 2.5% at 100% and 60% command.

### 2.12 · Flight rehearsal

Test the navigation loop with a changing payload.

We swapped the dummy payload for a heavier survey pod.

K N/m starts at 24 (range 4–48) · B Ns/m starts at 12.5 (range 2.5–30)

Tune ω rad/s to 2 and ζ to 0.625 within ±4%.

**Required bench**

Check the loaded suspension against an oscillating payload force.

Target response at 1 s and 8 s is 0.45406 and 0.38179. Peak effort 90. Match output and effort traces within 2.5% at 100% and 60% command.

## 3 · Space Expedition

### Tutorial practice

1. For v′ = −av + bu and u = −Kv, with a = 3, b = 2 and K = 2, what is the closed-loop pole?

2. A velocity pole is −5 per second. Time constant in seconds?

3. For p′ = v and constant v = 3 m/s, distance in 4 s?

### 3.1 · Stabilize the Ship

Correct the feedback sign and settle a disturbed attitude with proportional control.

Restore negative feedback. Reduce the tilt below 0.5° in six corrections without swinging more than 2° past level.

**Required bench**

The hull has rotated during cargo movement. Reject a sudden external torque without reversing feedback polarity.

Target response at 1 s and 8 s is 0.58832 and 0.96665. Peak effort 85. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.2 · Gyro drift

Separate sensor bias from real rotation.

After a cold eclipse the gyro shows rotation even at rest. The star tracker confirms two calibration rates before we lose sight of Earth.

Bias b starts at 0.75 (range 0.375–4.5) · Scale k starts at 0.6 (range 0.2–2.4)

Tune Low °/s to 0.4 and High °/s to 8.4 within ±1.5%.

**Required bench**

Restore the rate loop after gyro drift. Subtract the measured sensor bias before forming the outer error.

Target response at 1 s and 8 s is 0.81322 and 7.3363. Peak effort 8.3132. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.3 · Cargo shift

Re-estimate inertia after a payload transfer.

The cargo sled slipped outward during a burn. Our old attitude controller now overshoots and threatens the solar array.

Radius m starts at 3 (range 0.5–6) · K starts at 12 (range 4–48)

Tune ω rad/s to 1 and Overshoot % to 28.06 within ±1.5%.

**Required bench**

The cargo shift changed rotational inertia. Suppress a periodic torque while tracking the new heading.

Target response at 1 s and 8 s is 0.49659 and 0.99136. Peak effort 96. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.4 · Disturbance rejection

Counter a persistent external torque.

A coolant vent is applying a continuous torque. The wheel drive needs to hold the dish steady without responding to every vibration.

P starts at 15 (range 7.5–90) · D starts at 5 (range 1–12)

Tune Offset rad to 0.1 and Decay /s to 0.33333 within ±1.5%.

**Required bench**

The coolant vent applies steady torque. Use integral correction without sacrificing transient damping.

Target response at 1 s and 8 s is 1.4227 and 1.0809. Peak effort 110. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.5 · Delayed commands

Evaluate the effect of communication lag.

A damaged relay has added latency to the docking camera. The loop crosses unity while the last correction is still in transit.

K starts at 4.5 (range 0.75–9) · Delay s starts at 0.15 (range 0.05–0.6)

Tune Margin ° to 55.623 and Reserve s to 0.3236 within ±1.5%.

**Required bench**

A delayed beacon correction reaches the controller after the primary measurement. Rebuild the delayed feedback path and test for sustained oscillation.

Target response at 1 s and 8 s is 0.95624 and 1.0429. Peak effort 3. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.6 · Fuel limits

Handle actuator saturation during a course change.

One fuel line is blocked. A requested ten newtons would saturate our remaining valves during the braking pulse.

Limit N starts at 3 (range 1.5–18) · Pulse s starts at 3 (range 1–12)

Tune Δv m/s to 1.2 and Travel m to 2.4 within ±1.5%.

**Required bench**

Restore a fuel-limited braking pulse through the actuator lag. Add an opposing disturbance and compare velocity and demanded thrust.

Target response at 1 s and 8 s is 0.083403 and 0.37313. Peak effort 4.7792. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.7 · Backup autopilot

Transfer control between redundant sensors.

The main tracker keeps dropping frames above the landing site. Switching straight to the noisy backup jolts the steering loop.

Weight w starts at 0.125 (range 0.0625–0.75) · Trim b starts at 0.225 (range 0.075–0.9)

Tune Mean to 4.2 and Variance to 0.8125 within ±1.5%.

**Required bench**

The backup tracker disagrees with the primary. Combine both independent readings before returning the blended signal.

Target response at 1 s and 8 s is 1.0247 and 1.2807. Peak effort 3. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.8 · Recovery beacon

Suppress a delayed sensor disturbance while following a ramp.

**Required bench**

Suppress a delayed sensor disturbance while following a ramp.

Target response at 1 s and 8 s is 0.62771 and 7.3603. Peak effort 7.9136. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.9 · Approach guidance

Coordinate position and velocity loops.

The docking corridor is narrow and the approach camera is losing frames. A fast outer loop now excites the slower velocity servo.

K starts at 3 (range 0.5–6) · a starts at 7.5 (range 1.5–18)

Tune ω rad/s to 3.4641 and ζ to 0.86603 within ±1.5%.

**Required bench**

The inner velocity servo must stabilize before position capture. Reconnect the nested loops and restore disturbance rejection.

Target response at 1 s and 8 s is 0.72441 and 0.95796. Peak effort 2. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.10 · Payload capture

Restore velocity feedback on a loaded positioning loop.

**Required bench**

Restore velocity feedback on a loaded positioning loop.

Target response at 1 s and 8 s is 0.81545 and 0.99946. Peak effort 84. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.11 · Berthing assist

Combine a filtered PID path and inner velocity loop under changing external force.

**Required bench**

Combine a filtered PID path and inner velocity loop under changing external force.

Target response at 1 s and 8 s is 0.37944 and -0.099725. Peak effort 3.582. Match output and effort traces within 2.5% at 100% and 60% command.

### 3.12 · Precision landing

Follow the descent profile under changing load.

Our survey pod must land on a short lunar shelf. A partial payload release changed the mass and the range finder gives us only one powered descent.

Thrust N starts at 150 (range 25–300) · Mass kg starts at 7.5 (range 2.5–30)

Tune Distance m to 3.8186 and Impulse Ns to 95.465 within ±1.5%.

**Required bench**

Control descent during a changing gravity estimate. Reconnect velocity damping and position feedback, then compare the two load cases.

Target response at 1 s and 8 s is 0.55149 and 7.8096. Peak effort 14.818. Match output and effort traces within 2.5% at 100% and 60% command.

## Ranked design projects

Core · Build an open-loop cascade. Drive the gain from the step, then the plant. Scope plant output and measure controller effort.

Advanced · Close a negative feedback loop around the proportional controller and plant. Scope plant output and measure controller effort.

Expert · Build a negative feedback servo. Add the disturbance to controller output before the plant. Scope plant output and measure controller effort before the sum.

## Duel questions

1. The target is 12 and the sensor reads 7. Negative feedback error?

2. A sensor reads 1 V at 0 m and 7 V at 3 m. Sensitivity in V/m?

3. A command of 3 drives two forward gains of 2 and 5 in series. Open-loop output?

4. What is the DC gain of 18/(s+3)?

5. A stable unity feedback loop has forward DC gain 4. Final error for a step of 15?

6. A first-order pole is at −5 per second. Time constant in seconds?

7. A step response peaks at 25 and settles at 20. Overshoot in percent?

8. An amplitude ratio is 100. Magnitude in dB?

9. Loop phase at unity gain is −135 degrees. Phase margin in degrees?

10. For v′ = −3v + 2u and u = −4v, what is the closed-loop pole?

11. Unity negative feedback around K/(s(s+4)) gives natural frequency 5 rad/s. Damping ratio?

12. An inner unity negative feedback loop has forward gain 4. In series with gain 5 inside outer unity negative feedback, final output for step 10?

13. Unity negative feedback with G=12/(s(s+3)). Steady error for a ramp of slope 6?

14. The characteristic polynomial is s³+4s²+5s+K. Positive K at marginal stability?

15. A loop has phase −150° at crossover. An added delay introduces 12° lag there. New phase margin in degrees?

16. For x′=2x+3u with u=−Kx, what K places the pole at −10?

17. A second-order system has poles −3 ± 4j. Damping ratio?

18. A PI controller has Kp=3 and Ki=2. Error holds at 4 for 3 s starting with zero integral. Output just before 3 s?
