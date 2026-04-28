/**
 * Crucible Intermediate Representation.
 * Framework-neutral model that source readers emit and target writers consume.
 */

export interface IRProject {
  language: 'csharp' | 'java' | 'typescript' | 'python'
  framework: string
  version: string
  controllers: IRController[]
  entities: IREntity[]
  services: IRService[]
  config: IRConfig[]
  dependencies: IRDependency[]
  unsupported: IRUnsupported[]
}

export interface IRController {
  name: string
  basePath: string
  endpoints: IREndpoint[]
  attributes: string[]
  source: SourceLocation
}

export interface IREndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  path: string
  handler: string
  params: IRParam[]
  returnType: string
  attributes: string[]
}

export interface IRParam {
  name: string
  type: string
  source: 'body' | 'query' | 'route' | 'header'
  required: boolean
}

export interface IREntity {
  name: string
  table?: string
  fields: IRField[]
  relations: IRRelation[]
  source: SourceLocation
}

export interface IRField {
  name: string
  type: string
  nullable: boolean
  primaryKey: boolean
  column?: string
  attributes: string[]
}

export interface IRRelation {
  kind: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many'
  target: string
  field: string
  inverse?: string
}

export interface IRService {
  name: string
  dependencies: string[]
  methods: IRMethod[]
  lifetime: 'singleton' | 'scoped' | 'transient'
  source: SourceLocation
}

export interface IRMethod {
  name: string
  params: IRParam[]
  returnType: string
  body: string
  isAsync: boolean
}

export interface IRConfig {
  key: string
  value: string | number | boolean
  environment?: string
}

export interface IRDependency {
  name: string
  version: string
  origin: 'nuget' | 'maven' | 'npm' | 'pip'
}

export interface IRUnsupported {
  reason: string
  source: SourceLocation
  suggestion?: string
}

export interface SourceLocation {
  file: string
  line?: number
  column?: number
}
