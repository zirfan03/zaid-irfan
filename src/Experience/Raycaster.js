import * as THREE from 'three'
import Experience from './Experience.js'

export default class Raycaster {

    constructor()
    {
        this.experience = new Experience()
        this.sizes = this.experience.sizes
        this.camera = this.experience.camera

        // Setup
        this.pointer = new THREE.Vector2()
        this.clientX = 0
        this.clientY = 0
        this.pointerType = 'mouse'

        window.addEventListener('pointermove', (event) =>
        {
            this.pointerType = event.pointerType
            this.setPointer(event)
        })

        document.documentElement.addEventListener('mouseleave', () =>
        {
            this.pointer.set(10, 10)
        })

        this.setInstance()
    }

    setPointer(event)
    {
        this.clientX = event.clientX
        this.clientY = event.clientY

        this.pointer.x = (event.clientX / this.sizes.width) * 2 - 1
        this.pointer.y = - (event.clientY / this.sizes.height) * 2 + 1
    }

    setInstance()
    {
        this.instance = new THREE.Raycaster()
    }

    update()
    {
        this.instance.setFromCamera(this.pointer, this.camera.instance)
    }
}