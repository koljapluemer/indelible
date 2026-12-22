import { ref } from 'vue'
import { useCanvasManager } from './useCanvasManager'

const isActive = ref(false)
const canvasPosition = ref({ x: 0, y: 0 })  // canvas coords — editor position and element storage

export function useTextWorkflow() {
  const { addTextElement } = useCanvasManager()

  const start = (canvasX: number, canvasY: number) => {
    canvasPosition.value = { x: canvasX, y: canvasY }
    isActive.value = true
  }

  // Element is pushed and the editor hidden in the same tick, so there is no blank frame
  const confirm = (html: string): Promise<boolean> => {
    const saved = addTextElement(canvasPosition.value.x, canvasPosition.value.y, html)
    isActive.value = false
    return saved
  }

  const cancel = () => {
    isActive.value = false
  }

  return { isActive, canvasPosition, start, confirm, cancel }
}
