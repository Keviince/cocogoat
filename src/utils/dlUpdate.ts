import { ref, watch, type Ref } from 'vue'
import { apibase } from './apibase'

export const formatSize = (size: number) => {
    if (size < 1024) {
        return size + 'B'
    } else if (size < 1024 * 1024) {
        return (size / 1024).toFixed(0) + 'KB'
    } else if (size < 1024 * 1024 * 1024) {
        return (size / 1024 / 1024).toFixed(1) + 'MB'
    } else {
        return (size / 1024 / 1024 / 1024).toFixed(2) + 'GB'
    }
}

interface ClientUpdate {
    url: string
    version: string
    size: string
}

const update = ref<ClientUpdate>()
const loading = ref(false)

// Single-file builds evaluate all route modules before the app mounts.
async function loadUpdate() {
    if (loading.value || update.value) return
    loading.value = true
    try {
        const response = await fetch(await apibase('/upgrade/frostflake.json'))
        if (!response.ok) return
        const { url, version, size } = await response.json()
        if (new URL(url).protocol !== 'https:' || !version || !Number.isFinite(size)) return
        update.value = { url, version, size: formatSize(size) }
    } catch {
        // Offline or invalid response. Leave the download page available for a retry.
    } finally {
        loading.value = false
    }
}

export function useClientUpdate(promptVisible?: Ref<boolean>) {
    if (promptVisible) {
        watch(promptVisible, (visible) => {
            if (visible) return loadUpdate()
        })
    }
    return { update, loading, loadUpdate }
}
