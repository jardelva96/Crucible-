import { readdir, readFile, stat } from 'node:fs/promises'
import { join, extname } from 'node:path'

export interface ProjectDetection {
  language: string | null
  framework: string | null
  version: string | null
  files: number
  hints: string[]
}

export async function detectProject(path: string): Promise<ProjectDetection> {
  const hints: string[] = []
  let language: string | null = null
  let framework: string | null = null
  let version: string | null = null

  const csprojFiles = await findFiles(path, '.csproj', 3)
  if (csprojFiles.length > 0) {
    language = 'csharp'
    const content = await readFile(csprojFiles[0], 'utf-8')
    if (/<TargetFramework>net(\d+\.\d+)<\/TargetFramework>/i.test(content)) {
      version = content.match(/<TargetFramework>net(\d+\.\d+)<\/TargetFramework>/i)?.[1] ?? null
    }
    if (/Microsoft\.AspNetCore/i.test(content) || /Sdk="Microsoft\.NET\.Sdk\.Web"/i.test(content)) {
      framework = 'aspnet-core'
      hints.push('ASP.NET Core detected')
    }
    if (/Microsoft\.EntityFrameworkCore/i.test(content)) {
      hints.push('Entity Framework Core detected')
    }
  }

  const filesCount = await countFiles(path, ['.cs', '.ts', '.tsx', '.js', '.jsx', '.java', '.py'], 5)

  return { language, framework, version, files: filesCount, hints }
}

async function findFiles(dir: string, ext: string, depth: number): Promise<string[]> {
  if (depth < 0) return []
  const out: string[] = []
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    for (const e of entries) {
      const full = join(dir, e.name)
      if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules' && e.name !== 'bin' && e.name !== 'obj') {
        out.push(...(await findFiles(full, ext, depth - 1)))
      } else if (e.isFile() && extname(e.name).toLowerCase() === ext) {
        out.push(full)
      }
    }
  } catch {
    // ignore
  }
  return out
}

async function countFiles(dir: string, exts: string[], depth: number): Promise<number> {
  if (depth < 0) return 0
  let count = 0
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    for (const e of entries) {
      if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules' && e.name !== 'bin' && e.name !== 'obj') {
        count += await countFiles(join(dir, e.name), exts, depth - 1)
      } else if (e.isFile() && exts.includes(extname(e.name).toLowerCase())) {
        count++
      }
    }
  } catch {
    // ignore
  }
  return count
}
