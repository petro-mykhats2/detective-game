import { readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const usersDirectory = join(process.cwd(), "public", "instagrem", "users")
const outputFile = join(process.cwd(), "src", "features", "instagrem", "data", "generatedImages.json")
const supportedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"])

const manifest = {}
for (const username of readdirSync(usersDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()) {
  const userDirectory = join(usersDirectory, username)
  const images = readdirSync(userDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => supportedExtensions.has(fileName.slice(fileName.lastIndexOf(".")).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))

  if (images.length) manifest[username] = images
}

writeFileSync(outputFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8")
console.log(`Instagrem: indexed ${Object.values(manifest).reduce((total, images) => total + images.length, 0)} photos.`)
