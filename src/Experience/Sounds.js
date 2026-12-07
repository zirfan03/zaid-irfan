import Experience from './Experience.js'

export default class Sounds
{
    constructor()
    {
        this.experience = new Experience()
        this.debug = this.experience.debug

        this.settings = {
            muted: false,
            hoverVolume: 0.2,
            clickVolume: 0.3
        }

        this.hoverSound = new Audio('/sfx/portal_hover_sfx.mp3')
        this.clickSound = new Audio('/sfx/portal_click_sfx.mp3')

        this.hoverSound.preload = 'auto'
        this.clickSound.preload = 'auto'

        this.setDebug()
    }

    play(sound, volume)
    {
        if(this.settings.muted) return

        const instance = sound.cloneNode()
        instance.volume = volume

        instance.play().catch(() => {})
    }

    playHover()
    {
        this.play(this.hoverSound, this.settings.hoverVolume)
    }

    playClick()
    {
        this.play(this.clickSound, this.settings.clickVolume)
    }

    setDebug()
    {
        const folder = this.debug.gui.addFolder('Sounds')

        folder.add(this.settings, 'muted')
        folder.add(this.settings, 'hoverVolume').min(0).max(1).step(0.01).name('Hover SFX Volume')
        folder.add(this.settings, 'clickVolume').min(0).max(1).step(0.01).name('Click SFX Volume')
    }
}