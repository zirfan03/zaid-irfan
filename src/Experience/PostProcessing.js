import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/Addons.js'
import { RenderPass } from 'three/examples/jsm/Addons.js'
import { UnrealBloomPass } from 'three/examples/jsm/Addons.js'
import { ShaderPass } from 'three/examples/jsm/Addons.js'
import Experience from './Experience.js'

// Shaders
import colorVertexShader from '../shaders/colorAdjust/vertex.glsl'
import colorFragmentShader from '../shaders/colorAdjust/fragment.glsl'

export default class PostProcessing {

    constructor()
    {
        this.experience = new Experience()
        this.renderer = this.experience.renderer
        this.sizes = this.experience.sizes
        this.scene = this.experience.scene
        this.camera = this.experience.camera
        this.debug = this.experience.debug

        this.debugFolder = this.debug.gui.addFolder('post processing')

        // Setup
        this.effectComposer = new EffectComposer(this.renderer.instance)
        this.effectComposer.setSize(this.sizes.width, this.sizes.height)
        this.effectComposer.setPixelRatio(this.sizes.pixelRatio)

        this.renderPass = new RenderPass(this.scene, this.camera.instance)
        this.effectComposer.addPass(this.renderPass)

        this.unrealBloomPass = new UnrealBloomPass()
        this.effectComposer.addPass(this.unrealBloomPass)
        this.unrealBloomPass.strength = 0.375
        this.unrealBloomPass.radius = 1
        this.unrealBloomPass.threshold = 0.375

        this.setColorAdjustPass()
        this.setDebug()
    }

    setColorAdjustPass()
    {
        this.colorAdjustPass = new ShaderPass({
            uniforms: {
                tDiffuse: { value: null },
                uInvert: { value: 0 },
                uBrightness: { value: 0 },
                uContrast: { value: 1 },
                uSaturation: { value: 1 },
                uHue: { value: 0 },
                uTint: { value: new THREE.Color('#8b9efe')},
                uTintStrength: { value: 1 }
            },
            vertexShader: colorVertexShader,
            fragmentShader: colorFragmentShader
        })

        this.effectComposer.addPass(this.colorAdjustPass)
    }

    setDebug()
    {
        // Bloom
        this.debugFolder.add(this.unrealBloomPass, 'enabled').name('Bloom')
        this.debugFolder.add(this.unrealBloomPass, 'strength').min(0).max(2).step(0.0001).name('Bloom Strength')
        this.debugFolder.add(this.unrealBloomPass, 'radius').min(0).max(2).step(0.0001).name('Bloom Radius')
        this.debugFolder.add(this.unrealBloomPass, 'threshold').min(0).max(1).step(0.0001).name('Bloom Threshold')

        const uniforms = this.colorAdjustPass.uniforms
        const colorFolder = this.debugFolder.addFolder('Color Adjustments')

        colorFolder.add(this.colorAdjustPass, 'enabled')
        colorFolder.add(uniforms.uInvert, 'value').min(0).max(1).step(0.001).name('Invert')
        colorFolder.add(uniforms.uBrightness, 'value').min(-1).max(1).step(0.001).name('Brightness')
        colorFolder.add(uniforms.uContrast, 'value').min(0).max(3).step(0.001).name('Contrast')
        colorFolder.add(uniforms.uSaturation, 'value').min(0).max(3).step(0.001).name('Saturation')
        colorFolder.add(uniforms.uHue, 'value').min(-Math.PI).max(Math.PI).step(0.001).name('Hue')

        const tint = { color: '#8b9efe' }
        colorFolder.addColor(tint, 'color').name('tint').onChange((value) =>
        {
            uniforms.uTint.value.set(value)
        })
        colorFolder.add(uniforms.uTintStrength, 'value').min(0).max(1).step(0.001).name('Tint Strength')
    }

    resize()
    {
        this.effectComposer.setSize(this.sizes.width, this.sizes.height)
        this.effectComposer.setPixelRatio(this.sizes.pixelRatio)
    }

    update()
    {
        this.effectComposer.render()
    }
}