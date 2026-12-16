import categories from '../generated/amos-data/amos/achievements/index.js'
import chinese from '../generated/amos-data/amos/TextMap/TextMap-CHS.js'
import english from '../generated/amos-data/amos/TextMap/TextMap-EN.js'
import additions from './achievements73.mjs'

/**
 * Only fill gaps in amos-data. Its text indices, triggers and rewards take precedence per ID.
 * @param {import('../generated/amos-data/amos/achievements/typing').AchievementCategory[]} upstream
 * @param {string[]} zh
 * @param {string[]} en
 */
export function supplementAchievements(upstream, zh, en) {
    const known = new Set(upstream.flatMap((cat) => cat.achievements.map((item) => item.id)))
    const missing = additions.filter((item) => !known.has(item.id))
    if (!missing.length) return { categories: upstream, zh, en }

    const chinese = zh.slice()
    const english = en.slice()
    const text = ([cn, us]) => {
        const index = Math.max(chinese.length, english.length)
        chinese[index] = cn
        english[index] = us
        return index
    }
    const extra = missing.map(({ id, order, reward, hidden, name, desc, trigger, quest }) => ({
        id,
        order,
        reward,
        hidden,
        categoryId: 0,
        total: 1,
        name: text(name),
        desc: text(desc),
        trigger: quest
            ? { type: trigger, task: [{ taskId: 0, questId: quest.id, type: quest.type, name: text(quest.name) }] }
            : { type: trigger },
    }))
    const categories = upstream.map((cat) =>
        cat.id !== 0
            ? cat
            : {
                  ...cat,
                  achievements: [...cat.achievements, ...extra].sort((a, b) => a.order - b.order),
                  totalReward: cat.totalReward + extra.reduce((sum, a) => sum + a.reward, 0),
              },
    )
    return { categories, zh: chinese, en: english }
}

const merged = supplementAchievements(categories, chinese, english)
export const chs = merged.zh
export const en = merged.en
export default merged.categories
