// TypeScript declarations for jsonview library

declare module 'jsonview' {
  interface JsonViewOptions {
    value?: unknown;
    key?: string | null;
    parent?: JsonViewNode | null;
    isExpanded?: boolean;
    type?: string | null;
    children?: JsonViewNode[];
    el?: HTMLElement | null;
    depth?: number;
    dispose?: (() => void) | null;
  }

  interface JsonViewNode {
    key: string | null;
    parent: JsonViewNode | null;
    value: unknown;
    isExpanded: boolean;
    type: string | null;
    children: JsonViewNode[];
    el: HTMLElement | null;
    depth: number;
    dispose: (() => void) | null;
  }

  interface JsonViewAPI {
    toggleNode: (node: JsonViewNode) => void;
    render: (node: JsonViewNode, container: HTMLElement) => void;
    create: (data: unknown) => JsonViewNode;
    renderJSON: (data: unknown, container: HTMLElement) => JsonViewNode;
    expand: (node: JsonViewNode) => void;
    collapse: (node: JsonViewNode) => void;
    traverse: (node: JsonViewNode, callback: (node: JsonViewNode) => void) => void;
    destroy: (node: JsonViewNode) => void;
  }

  const jsonview: JsonViewAPI;
  export = jsonview;
}
