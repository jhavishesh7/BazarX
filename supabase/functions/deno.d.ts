/// <reference lib="esnext" />
/// <reference lib="dom" />

declare namespace Deno {
  export function serve(handler: (req: Request) => Response | Promise<Response>): void;
  
  export namespace env {
    export function get(key: string): string | undefined;
  }
}

// Support for npm: import scheme
declare module 'npm:@supabase/supabase-js@2' {
  export function createClient(url: string, key: string, options?: any): any;
  // Allow any other exports from supabase-js
  const _exports: any;
  export = _exports;
}

// Fallback for any other npm: imports
declare module 'npm:*' {
  const content: any;
  export = content;
}

