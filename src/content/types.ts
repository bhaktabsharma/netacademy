export type Question = { s: string; q: string; o?: string[]; a: number[] | string; why: string };
export type Lesson = { sections: { h: string; p?: string[]; list?: string[]; table?: string[]; steps?: string[]; code?: string }[]; short?: boolean; challenge?: { task: string; hints: string[]; solution: string }; quiz: Question[] };
