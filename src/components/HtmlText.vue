<template>
  <div
    :class="CANVAS_TEXT_CLASS"
    v-html="sanitizedContent"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { CANVAS_TEXT_CLASS } from '../utils/canvasText'

interface HtmlTextProps {
  content: string
}

const props = defineProps<HtmlTextProps>()

// Enhanced HTML sanitization for markdown-style content
const sanitizedContent = computed(() => {
  const allowedTags = [
    'p', 'br', 'div',
    'strong', 'b', 'em', 'i', 'u', 's',
    'ul', 'ol', 'li',
    'blockquote',
    'a',
    'code', 'pre', 'hr',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6'
  ]
  const allowedTagsRegex = new RegExp(`<(?!/?(?:${allowedTags.join('|')})\\b)[^>]+>`, 'gi')

  return props.content.replace(allowedTagsRegex, '')
})
</script>