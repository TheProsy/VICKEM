import { register } from "node:module"

const hookCode = `
import { access } from "node:fs/promises"
import { fileURLToPath } from "node:url"

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context)
  } catch (error) {
    if (error && error.code === "ERR_MODULE_NOT_FOUND" && (specifier.startsWith("./") || specifier.startsWith("../"))) {
      for (const ext of [".ts", ".tsx"]) {
        const candidate = specifier + ext
        try {
          const resolved = await nextResolve(candidate, context)
          await access(fileURLToPath(resolved.url))
          return resolved
        } catch {
          // try next extension
        }
      }
    }
    throw error
  }
}
`

register(`data:text/javascript,${encodeURIComponent(hookCode)}`, import.meta.url)
