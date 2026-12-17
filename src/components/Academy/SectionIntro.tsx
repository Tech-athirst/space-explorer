import {chapterNames,type Chapter} from '../../subjects/chapters'
import {titles,type Subject} from '../../subjects/academy'
import {Environment} from './ChapterMap'
import {DialogueBox} from '../Storybook'

const outcomes={
  digital:[
    ['Can you trust the signal from a single switch?', 'Read binary words and truth tables.','Build gates, selectors and decoders.','Capture a signal and check when it changes.'],
    ['The flight computer must remember a command between clock edges.', 'Trace latches and flip-flops.','Connect registers, counters and arithmetic circuits.','Predict the outputs before each clock edge.'],
    ['The docking controller must reject a bad command, even mid-flight.', 'Turn a sequence of events into states.','Combine stored decisions with live safety inputs.','Check timing and simplify redundant logic.']
  ],
  analog:[
    ['Where does the current go when the lamp turns on?', 'Measure voltage and current in a closed circuit.','Use diodes to steer current.','Bias a transistor and measure signal gain.'],
    ['The radio needs a steady supply and a clean signal.', 'Rectify and smooth a power rail.','Set transistor bias and op-amp feedback.','Check filter response and amplifier headroom.'],
    ['Can you bring a faint beacon through without distorting it?', 'Split gain between stages.','Find clipping, interference and thermal drift.','Balance bandwidth against stability.']
  ],
  control:[
    ['Can Pip stop exactly on the line?', 'Model a plant with a transfer function.','Compare open and closed loops.','Measure rise time, overshoot and tracking error.'],
    ['A fast steering correction can make the ship oscillate.', 'Trace interconnected feedback blocks.','Read pole locations and Bode plots.','Tune a PID controller and test stability.'],
    ['The cargo has shifted. Keep the ship steady through landing.', 'Describe motion with position and velocity states.','Tune inner and outer control loops.','Reject disturbances without exceeding actuator limits.']
  ],
  network:[
    ['The pump starts and the radio cuts out. Where did the voltage drop?', 'Measure resistance, current and power.','Apply Kirchhoff’s laws to branches and loops.','Compare equivalent circuits under load.'],
    ['How will the power bus behave when the ship starts its engines?', 'Budget current across branches.','Use node and mesh analysis.','Test switching transients in capacitors and coils.'],
    ['The ship is entering eclipse. Make the remaining energy count.', 'Reduce sources to Thévenin and Norton models.','Use superposition to isolate faults.','Check power transfer and recovery after switching.']
  ]
}

export function SectionIntro({subject,chapter,begin,back}:{subject:Subject,chapter:Chapter,begin:()=>void,back:()=>void}){
  const [prompt,...skills]=outcomes[subject][chapter]
  return <main className="academy arrive">
    <div className="tools"><button onClick={back}>← All sections</button><small>{titles[subject]} · {chapterNames[chapter]}</small></div>
    <article className="course sectionIntro">
      <div>
        <h2>What you’ll learn</h2>
        <ol>{skills.map(skill=><li key={skill}>{skill}</li>)}</ol>
        <button className="primary" onClick={begin}>Continue →</button>
      </div>
      <div className="sectionScene">
        <Environment subject={subject} c={chapter}/>
        <div className="exchange spoken"><DialogueBox speaker="Professor Vega" text={prompt} animated={false}/></div>
      </div>
    </article>
  </main>
}
