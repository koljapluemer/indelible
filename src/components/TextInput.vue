<template>
  <!-- Tiptap editor mounted inside the canvas layer, positioned exactly like a committed text element -->
  <!-- v-show (not v-if) keeps the editor mounted, so focus on open is reliable -->
  <div
    ref="wrapper"
    v-show="isVisible"
    class="absolute"
    :style="{
      left: Math.round(position.x) + 'px',
      top: Math.round(position.y) + 'px'
    }"
  >
    <EditorContent v-if="editor" :editor="editor" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Typography from '@tiptap/extension-typography'
import { CANVAS_TEXT_CLASS } from '../utils/canvasText'
import { useViewport } from '../composables/useViewport'

interface TextInputProps {
  isVisible: boolean
  position: { x: number; y: number } // canvas coordinates
}

interface TextInputEmits {
  confirm: [html: string]
  cancel: []
}

const props = defineProps<TextInputProps>()
const emit = defineEmits<TextInputEmits>()

const wrapper = ref<HTMLElement>()
const { viewport, setViewport } = useViewport()

// Text never wraps, so slide the page (like paper in a typewriter) to keep the caret in view
const CARET_MARGIN = 48
const keepCaretVisible = () => {
  const view = editor.value?.view
  const container = wrapper.value?.closest('[data-canvas]')
  if (!props.isVisible || !view || !container) return

  const caret = view.coordsAtPos(view.state.selection.head)
  const rect = container.getBoundingClientRect()
  const shift = (start: number, end: number, min: number, max: number) =>
    start < min + CARET_MARGIN ? min + CARET_MARGIN - start
      : end > max - CARET_MARGIN ? max - CARET_MARGIN - end
        : 0
  const dx = shift(caret.left, caret.right, rect.left, rect.right)
  const dy = shift(caret.top, caret.bottom, rect.top, rect.bottom)
  if (dx || dy) {
    setViewport({ x: viewport.value.x + dx, y: viewport.value.y + dy, scale: viewport.value.scale })
  }
}

const cancelText = () => {
  emit('cancel')
  editor.value?.commands.clearContent()
}

const confirmText = () => {
  if (!editor.value) return
  if (editor.value.isEmpty) {
    cancelText()
    return
  }
  emit('confirm', editor.value.getHTML())
  editor.value.commands.clearContent()
}

const editor = useEditor({
  extensions: [
    // StarterKit v3 already bundles Link and Underline
    StarterKit.configure({
      link: { openOnClick: false },
    }),
    Typography,
  ],
  content: '',
  editorProps: {
    attributes: {
      class: `focus:outline-none ${CANVAS_TEXT_CLASS}`,
    },
    handleKeyDown: (_view, event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        cancelText()
        return true
      }
      return false
    },
  },
  editable: false, // Start disabled
  onSelectionUpdate: keepCaretVisible,
})

watch(() => props.isVisible, (visible) => {
  if (editor.value) {
    if (visible) {
      editor.value.setEditable(true)
      nextTick(() => {
        // Never let focus scroll the overflow-hidden canvas container
        editor.value?.commands.focus('end', { scrollIntoView: false })
      })
    } else {
      editor.value.setEditable(false)
      editor.value.commands.clearContent()
    }
  }
})

defineExpose({
  confirmText
})
</script>
