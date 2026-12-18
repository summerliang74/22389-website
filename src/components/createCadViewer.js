import {
  DirectionalLight, HemisphereLight, OrthographicCamera, PCFShadowMap, Scene, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import modelUrl from '../decode.glb?url'

export function createCadViewer(canvas, onReady, onError) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  // Only the camera moves. Reuse the shadow map while inspecting the assembly.
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 6)
  camera.position.set(-1.5, 1.02, -1.05)
  const controls = new OrbitControls(camera, canvas)
  controls.target.set(-0.01, -0.024, -0.016)
  controls.update()
  controls.saveState()
  controls.zoomToCursor = true
  controls.maxTargetRadius = 0.4
  controls.minZoom = 0.7
  controls.maxZoom = 5
  controls.rotateSpeed = 0.65

  const key = new DirectionalLight(0xfff4dd, 2.05)
  key.position.set(-1.6, 2, -0.8)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -0.4, right: 0.4, top: 0.4, bottom: -0.4, near: 1, far: 4 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.0006
  const rim = new DirectionalLight(0xc5d8ff, 1.5)
  rim.position.set(1, 0.4, 1)
  scene.add(key, rim, new HemisphereLight(0xf4f7ff, 0xb4bccb, 0.95))

  let disposed = false
  function render() {
    renderer.render(scene, camera)
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    const scale = Math.max(0.68 / width, 0.72 / height) / 2
    camera.left = -width * scale
    camera.right = width * scale
    camera.top = height * scale
    camera.bottom = -height * scale
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    render()
  }

  function releaseModel(model) {
    model.traverse(node => {
      if (!node.isMesh && !node.isLine) return
      if (node.isInstancedMesh) node.dispose()
      node.geometry.dispose()
      node.material.dispose()
    })
  }

  const observer = new ResizeObserver(resize)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loader.loadAsync(modelUrl).then(({ scene: robot }) => {
    if (disposed) return releaseModel(robot)
    robot.traverse(node => {
      if (node.isMesh) {
        node.castShadow = node.receiveShadow = true
        // Keep the CAD outlines visible on coplanar faces.
        node.material.polygonOffset = true
        node.material.polygonOffsetFactor = 1
        node.material.polygonOffsetUnits = 160
      }
    })
    scene.add(robot)
    renderer.shadowMap.needsUpdate = true
    resize()
    observer.observe(canvas)
    controls.addEventListener('change', render)
    onReady()
  }).catch(error => {
    if (!disposed) onError(error)
  })

  return {
    controls,
    dispose() {
      disposed = true
      observer.disconnect()
      controls.removeEventListener('change', render)
      controls.dispose()
      releaseModel(scene)
      key.shadow.dispose()
      renderer.dispose()
    },
  }
}
