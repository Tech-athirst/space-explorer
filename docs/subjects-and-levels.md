# Subjects and levels

[Project overview](project-overview.md) · [Repository](../README.md)

## Playing

Use **Start Learning → The Academy → Open Level 1** for the illustrated digital opening. Use Subjects to switch courses. Continue Learning returns to the saved activity. Rankings counts the twelve available levels and includes previously earned XP.

| Chapter | Digital Electronics | Analog Electronics | Control Systems | Network Theory |
| --- | --- | --- | --- | --- |
| The Academy | Signals and logic gates · labs 1–6 | The First Circuit | The Autonomous Robot | The Circuit Investigation |
| Spaceship Construction | Flight computer · labs 7–9 | Power and Signal Systems | Navigation Control | The Power Distribution Network |
| Space Expedition | Orbital docking · lab 10 | Signal Recovery | Stabilize the Ship | The Energy Recovery Mission |

The analog academy introduces Ohm’s law at the lamp bench. Its previews focus on semiconductor devices and signal processing. Network Theory covers resistive networks, equivalent circuits and later transient analysis. Each analog, control and network challenge includes a temporary demonstration. Returning to the challenge restores the player’s own settings.

## Classroom progression

| Lab | Exercise | Test rows | XP |
| --- | --- | ---: | ---: |
| 01 | Switch → LED | 2 | 50 |
| 02 | AND lift interlock | 4 | 75 |
| 03 | OR emergency alert | 4 | 75 |
| 04 | NOT backup lamp | 2 | 100 |
| 05 | NAND and NOR battery indicators | 4 | 125 |
| 06 | XOR mismatch and XNOR comparison | 4 | 125 |
| 07 | Simplify (A · B) + (A · ¬B) with at most one gate | 4 | 150 |
| 08 | Half adder, SUM and CARRY | 4 | 175 |
| 09 | Full adder with Cin, SUM and Cout | 8 | 225 |
| 10 | Docking clearance with independent sensor fault indicator | 8 | 300 |

Only a passing submission awards XP. Digital labs advance in order within each chapter. The ten labs total 1,400 XP. Analog, control and network each award 100, 150 and 200 XP across their three chapters. Replays preserve completion and award no additional XP.

## Adding content

The catalog in [chapters.ts](../src/subjects/chapters.ts) defines 108 positions, including 96 previews. The map disables previews. It does not offer a way to start an unfinished level. Digital labs are exercises inside the three available digital levels. Passing a lab does not unlock a preview. A new level needs its own save identity, activity, checks, narration and migration tests before the map can launch it.
