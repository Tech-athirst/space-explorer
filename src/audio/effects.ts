// Short damped mechanical transients. No oscillator or hover soundtrack.
class Effects {
  private ctx?: AudioContext
  private gain=0
  private success?:HTMLAudioElement
  configure(enabled:boolean,level:number){
    this.gain=enabled?level:0
    if(this.success)this.success.volume=this.gain
  }
  private contact(seconds:number,decay:number){
    if(!this.gain||document.hidden||!window.AudioContext)return
    const c=this.ctx??=new AudioContext()
    if(c.state==='suspended')void c.resume()
    const b=c.createBuffer(1,Math.ceil(seconds*c.sampleRate),c.sampleRate)
    const samples=b.getChannelData(0)
    let last=0
    for(let i=0;i<samples.length;i++){
      last=.83*last+.17*(Math.random()*2-1)
      samples[i]=last*Math.exp(-decay*i/c.sampleRate)*this.gain*.8
    }
    const source=c.createBufferSource()
    source.buffer=b
    source.connect(c.destination)
    source.start()
  }
  playHover(){}
  playClick(){this.contact(.065,90)}
  playConnect(){this.contact(.11,54)}
  playConfirm(){this.playConnect()}
  playScan(){this.contact(.35,14)}
  playAlert(){this.contact(.22,29)}
  playBoot(){
    if(!this.gain||document.hidden)return
    const a=this.success??=new Audio('/audio/sound-effects/success.ogg')
    a.currentTime=0
    a.volume=this.gain
    void a.play().catch(()=>{})
  }
  stop(){this.success?.pause()}
}
export const sfx=new Effects()
