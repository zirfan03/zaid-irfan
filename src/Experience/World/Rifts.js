import * as THREE from 'three'
import gsap from 'gsap'
import Experience from '../Experience.js'

// Shaders
import portalVertexShader from '/src/shaders/portal/vertex.glsl'
import portalFragmentShader from '/src/shaders/portal/fragment.glsl'

export default class Rifts
{
    constructor()
    {
        this.experience = new Experience()
        this.scene = this.experience.scene
        this.time = this.experience.time
        this.resources = this.experience.resources
        this.raycaster = this.experience.raycaster
        this.sounds = this.experience.sounds
        this.hoveredPortal = null
        this.tooltip = document.querySelector('.portal-tooltip')
        this.debug = this.experience.debug

        this.currentIntersect = this.raycaster.currentIntersect

        // Setup
        this.resource = this.resources.items.sceneModel

        this.setModel()
        this.setTextures()
        this.setMaterial()
        this.setDebug()
        this.setModalAnimations()
        this.setModalMenus()
        this.setWorkDescriptions()
    }

    setModel()
    {
        this.model = this.resource.scene
        this.model.scale.set(1, 1, 1)
        this.scene.add(this.model)

        this.portal1Mesh = this.model.children[2]
        this.portal2Mesh = this.model.children[1]
        this.portal3Mesh = this.model.children[0]
        this.bakeGroup1 = this.model.children[3]
        this.bakeGroup2 = this.model.children[4]
        this.bakeGroup3 = this.model.children[5]
    }

    setTextures()
    {
        this.textures = {}

        this.textures.bake1 = this.resources.items.bakeTexture1
        this.textures.bake1.flipY = false
        this.textures.bake1.colorSpace = THREE.SRGBColorSpace

        this.textures.bake2 = this.resources.items.bakeTexture2
        this.textures.bake2.flipY = false
        this.textures.bake2.colorSpace = THREE.SRGBColorSpace

        this.textures.bake3 = this.resources.items.bakeTexture3
        this.textures.bake3.flipY = false
        this.textures.bake3.colorSpace = THREE.SRGBColorSpace

    }

    setMaterial()
    {
        // Emissives

        this.portalColors = {
            portal1: { out: '#2e2141', in: '#696969', hover: '#a061fd'},
            portal2: { out: '#2e2141', in: '#696969', hover: '#a061fd'},
            portal3: { out: '#2e2141', in: '#696969', hover: '#a061fd'}
        }

        this.portals = [
            { mesh: this.portal1Mesh, colors: this.portalColors.portal1, label: 'WORK' },
            { mesh: this.portal2Mesh, colors: this.portalColors.portal2, label: 'JOURNAL' },
            { mesh: this.portal3Mesh, colors: this.portalColors.portal3, label: 'INFO' },
        ]

        for(const portal of this.portals)
        {
            portal.mesh.material = new THREE.ShaderMaterial({
                vertexShader: portalVertexShader,
                fragmentShader: portalFragmentShader,
                uniforms: {
                    uTime: { value: 0 },
                    uColorOut: { value: new THREE.Color(portal.colors.out)},
                    uColorIn: { value: new THREE.Color(portal.colors.in)}
                }
            })
        }

        // Static

        this.bakeGroup1.material = new THREE.MeshBasicMaterial ({
            map: this.textures.bake1
        })

        this.bakeGroup2.material = new THREE.MeshBasicMaterial ({
            map: this.textures.bake2
        })

        this.bakeGroup3.material = new THREE.MeshBasicMaterial ({
            map: this.textures.bake3
        })
    }

    setDebug()
    {
        this.portalDebugFolder = this.debug.gui.addFolder('Portal Colors')

        Object.entries(this.portalColors).forEach(([name, colors], index) =>
        {
            const folder = this.portalDebugFolder.addFolder(name)

            folder.addColor(colors, 'out').onChange((value) =>
            {
                this.portals[index].mesh.material.uniforms.uColorOut.value.set(value)
            })

            folder.addColor(colors, 'in')
            folder.addColor(colors, 'hover')
        })
    }

    setModalMenus()
    {

        this.modals = {
            work: document.querySelector(".modal.work") ,
            info: document.querySelector(".modal.info")
        }

        this.journalLink = "https://www.are.na/share/mCOIQOv"

        this.isModalOpen = false
    }

    setModalAnimations()
    {
        this.showModal = (modal) => {

            this.isModalOpen = true
            
            modal.style.display = "block"
            document.body.style.cursor = "default"
            this.experience.camera.controls.enabled = false

            gsap.set(modal,
                {
                    opacity: 0
                }
            )

            gsap.to(modal, 
                {
                    opacity: 1,
                    duration: 0.5,
                    ease: "power1.inOut"
                }
             )
        }

        this.hideModal = (modal) => {
            gsap.to(modal, 
                {
                    opacity: 0,
                    duration: 0.5,
                    ease: "power1.inOut",
                    onComplete: () => {
                        modal.style.display = "none"
                        this.isModalOpen = false
                        this.experience.camera.controls.enabled = true
                    }
                }
            )
        }

        this.currentIntersect = null

        let downX = 0
        let downY = 0

        window.addEventListener('pointerdown', (event) =>
        {
            downX = event.clientX
            downY = event.clientY
        })

        window.addEventListener('click', (event) =>
        {
            if(this.isModalOpen) return
            
            if(Math.hypot(event.clientX - downX, event.clientY - downY) > 6) return

            this.raycaster.setPointer(event)
            this.raycaster.update()

            const hit = this.raycaster.instance.intersectObjects(
                [this.portal1Mesh, this.portal2Mesh, this.portal3Mesh]
            )[0]

            if (!hit) return

            this.sounds.playClick()

            switch(hit.object)
            {
                case this.portal1Mesh:
                    this.showModal(this.modals.work)
                    break

                case this.portal2Mesh:
                    window.open(this.journalLink, "_blank", "noopener, noreferrer")
                    break

                case this.portal3Mesh:
                    this.showModal(this.modals.info)
                    break
            }
        })

        document.querySelectorAll(".exit-button").forEach(button => 
        {
            button.addEventListener('click', (event) => {
                this.modal = event.target.closest(".modal")
                this.hideModal(this.modal)
            })
        })
    }

    setWorkDescriptions()
    {
        this.showViewer = (viewer) => {

            gsap.killTweensOf(viewer)
            
            viewer.style.display = "block"

            gsap.set(viewer,
                {
                    opacity: 0
                }
            )

            gsap.to(viewer, 
                {
                    opacity: 1,
                    duration: 0.5,
                    ease: "power1.inOut"
                }
             )
        }

        this.hideViewer = (viewer) => {

            gsap.killTweensOf(viewer)

            gsap.to(viewer, 
                {
                    opacity: 0,
                    duration: 0.5,
                    ease: "power1.inOut",
                    onComplete: () => {
                        viewer.style.display = "none"
                    }
                }
            )
        }

        const projectIds = [1, 2, 3, 4, 5, 6, 7]

        this.projectViewers = projectIds.map(id =>
            document.querySelector(`.works-viewer.work${id}`)
        )

        this.projectBtns = projectIds.map(id =>
            document.querySelector(`.works-nav-list.work${id}`)
        )

        this.selectedProject = null

        this.selectProject = (index, animate = true) =>
        {
            // Clicking the project that is already open does nothing
            if(index === this.selectedProject) return

            this.selectedProject = index

            // Button styling
            this.projectBtns.forEach((button, buttonIndex) =>
            {
                const isSelected = buttonIndex === index
                button.classList.toggle('selected', isSelected)
                button.setAttribute('aria-pressed', isSelected)
            })
                
            // Viewers
            this.projectViewers.forEach((viewer, viewerIndex) =>
            {
                if(viewerIndex === index)
                {
                    if(animate)
                    {
                        this.showViewer(viewer)
                    }
                    else
                    {
                        viewer.style.display = "block"
                        gsap.set(viewer, { opacity: 1 })
                    }
                }
                else
                {
                    if(animate)
                    {
                        this.hideViewer(viewer)
                    }
                    else
                    {
                        viewer.style.display = "none"
                        gsap.set(viewer, { opacity: 0 })
                    }
                }
            })
        }

        this.projectBtns.forEach((button, index) =>
        {
            button.addEventListener('click', () =>
            {
                this.selectProject(index)
            })
        })

        this.selectProject(projectIds.length -1, false)
    }

    showTooltip(label)
    {
        if(this.tooltip.textContent !== label)
        {
            this.tooltip.textContent = label
        }

        this.tooltip.classList.add('visible')

        const offset = 16
        const width = this.tooltip.offsetWidth
        const height = this.tooltip.offsetHeight

        let x = this.raycaster.clientX + offset
        let y = this.raycaster.clientY + offset

        if(x + width > window.innerWidth)
            x = this.raycaster.clientX - width - offset

        if(y + height > window.innerHeight)
            y = this.raycaster.clientY - height - offset

        this.tooltip.style.transform = `translate(${x}px, ${y}px)`
    }

    hideTooltip()
    {
        this.tooltip.classList.remove('visible')
    }

    update()
    {   
        this.portal1Mesh.material.uniforms.uTime.value += this.time.delta * 0.00125
        this.portal2Mesh.material.uniforms.uTime.value += this.time.delta * 0.00125
        this.portal3Mesh.material.uniforms.uTime.value += this.time.delta * 0.00125

        if(this.isModalOpen) {

            document.body.style.cursor = "default"

            for(const portal of this.portals)
            {
                portal.mesh.material.uniforms.uColorIn.value.set(portal.colors.in)
            }

            this.currentIntersect = null
            this.hoveredPortal = null

            // Tooltip
            this.hideTooltip()
            
            return
        }

        this.raycasterObjects = this.portals.map(portal => portal.mesh)
        this.intersects = this.raycaster.instance.intersectObjects(this.raycasterObjects)

        for(const portal of this.portals)
        {
            portal.mesh.material.uniforms.uColorIn.value.set(portal.colors.in)
        }

        if(this.intersects.length)
        {
            const hovered = this.portals.find(portal => portal.mesh === this.intersects[0].object)

            if(hovered)
            {
                hovered.mesh.material.uniforms.uColorIn.value.set(hovered.colors.hover)
            }

            if(hovered !== this.hoveredPortal)
            {
                this.sounds.playHover()
                this.hoveredPortal = hovered
            }

            if(hovered && this.raycaster.pointerType !== 'touch')
                this.showTooltip(hovered.label)
            else
                this.hideTooltip()

            if(this.currentIntersect === null)
            {
                document.body.style.cursor = "pointer"
            }

            this.currentIntersect = this.intersects[0]
        }
        else
        {
            if(this.currentIntersect)
            {
                document.body.style.cursor = "default"
            }

            this.currentIntersect = null
            this.hoveredPortal = null

            // Tooltip
            this.hideTooltip()
        }
    }
}