export type SqlValue=string|number|null;
export type SqlRow=Record<string,any>;

export interface SqlRunner {
 query(text:string,...values:SqlValue[]):Promise<{rows:SqlRow[];changes:number}>;
}

export interface Database extends SqlRunner {
 transaction<T>(work:(runner:SqlRunner)=>Promise<T>):Promise<T>;
}

export type SiteEnv=Record<string,string|undefined>;
